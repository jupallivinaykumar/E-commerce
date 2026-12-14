
from django.db import IntegrityError, transaction
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from apps.products.models import Product

from .models import WishlistItem
from .serializers import (
    WishlistItemSerializer,
    AddWishlistItemSerializer,
)
from apps.cart.permissions import IsCustomer


class WishlistBaseView(APIView):
    permission_classes = [IsAuthenticated, IsCustomer]

    def wishlist_response(self, request):
        items = WishlistItem.objects.filter(
            user=request.user
        ).select_related("product")

        serializer = WishlistItemSerializer(
            items,
            many=True,
            context={"request": request}
        )

        return Response(serializer.data)


class WishlistListCreateView(WishlistBaseView):

    def get(self, request):
        return self.wishlist_response(request)

    def post(self, request):
        serializer = AddWishlistItemSerializer(
            data=request.data
        )
        serializer.is_valid(raise_exception=True)

        product_id = serializer.validated_data["product_id"]

        product = get_object_or_404(
            Product,
            pk=product_id,
            is_active=True,
            category__is_active=True
        )

        item, created = WishlistItem.objects.get_or_create(
            user=request.user,
            product=product
        )

        return self.wishlist_response(request)


class RemoveWishlistItemView(WishlistBaseView):

    def delete(self, request, item_id):
        item = get_object_or_404(
            WishlistItem,
            pk=item_id,
            user=request.user
        )

        item.delete()

        return self.wishlist_response(request)


class ClearWishlistView(WishlistBaseView):

    def delete(self, request):
        WishlistItem.objects.filter(
            user=request.user
        ).delete()

        return self.wishlist_response(request)
