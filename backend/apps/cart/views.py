from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from apps.products.models import Product

from .models import Cart, CartItem
from .serializers import (
    CartSerializer,
    AddCartItemSerializer,
    UpdateCartItemSerializer,
)
from .permissions import IsCustomer


class CartBaseView(APIView):
    permission_classes = [IsAuthenticated, IsCustomer]

    def get_cart(self, user):
        cart, created = Cart.objects.get_or_create(user=user)

        return Cart.objects.prefetch_related(
            "items__product"
        ).get(pk=cart.pk)

    def cart_response(self, cart, request):
        serializer = CartSerializer(
            cart,
            context={"request": request}
        )

        return Response(serializer.data)


class CartDetailView(CartBaseView):

    def get(self, request):
        cart = self.get_cart(request.user)

        return self.cart_response(cart, request)


class AddCartItemView(CartBaseView):

    def post(self, request):
        serializer = AddCartItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        product_id = serializer.validated_data["product_id"]
        quantity = serializer.validated_data["quantity"]

        with transaction.atomic():

            cart = Cart.objects.get_or_create(
                user=request.user
            )[0]

            cart = Cart.objects.select_for_update().get(
                pk=cart.pk
            )

            product = get_object_or_404(
                Product.objects.select_for_update(),
                pk=product_id,
                is_active=True
            )

            item = CartItem.objects.filter(
                cart=cart,
                product=product
            ).first()

            new_quantity = quantity

            if item:
                new_quantity += item.quantity

            if new_quantity > product.stock:
                return Response(
                    {
                        "error": (
                            f"Only {product.stock} units "
                            "are currently available."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            if item:
                item.quantity = new_quantity
                item.save(update_fields=["quantity"])
            else:
                CartItem.objects.create(
                    cart=cart,
                    product=product,
                    quantity=quantity
                )

        cart = self.get_cart(request.user)

        return self.cart_response(cart, request)


class UpdateCartItemView(CartBaseView):

    def patch(self, request, item_id):
        serializer = UpdateCartItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        quantity = serializer.validated_data["quantity"]

        with transaction.atomic():

            cart = Cart.objects.select_for_update().filter(
                user=request.user
            ).first()

            if not cart:
                return Response(
                    {"error": "Cart not found."},
                    status=status.HTTP_404_NOT_FOUND
                )

            item = get_object_or_404(
                CartItem.objects.select_related("product"),
                pk=item_id,
                cart=cart
            )

            product = Product.objects.select_for_update().get(
                pk=item.product_id
            )

            if not product.is_active:
                return Response(
                    {"error": "This product is no longer available."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if quantity > product.stock:
                return Response(
                    {
                        "error": (
                            f"Only {product.stock} units "
                            "are currently available."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            item.quantity = quantity
            item.save(update_fields=["quantity"])

        cart = self.get_cart(request.user)

        return self.cart_response(cart, request)


class RemoveCartItemView(CartBaseView):

    def delete(self, request, item_id):

        cart = Cart.objects.filter(
            user=request.user
        ).first()

        if not cart:
            return Response(
                {"error": "Cart not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        item = get_object_or_404(
            CartItem,
            pk=item_id,
            cart=cart
        )

        item.delete()

        cart = self.get_cart(request.user)

        return self.cart_response(cart, request)


class ClearCartView(CartBaseView):

    def delete(self, request):

        cart = Cart.objects.filter(
            user=request.user
        ).first()

        if cart:
            cart.items.all().delete()

        cart = self.get_cart(request.user)

        return self.cart_response(cart, request)