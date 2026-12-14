from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.cart.permissions import IsCustomer
from apps.inventory.models import StockMovement
from apps.payments.models import Payment
from apps.products.models import Product

from .models import Order
from .serializers import CheckoutOrderSerializer, OrderSerializer
from .services import create_order_from_cart


def visible_orders(user):
    queryset = Order.objects.select_related("user").prefetch_related(
        "items__product"
    )

    if user.role in ["ADMIN", "SUPER_ADMIN", "SUPPORT"]:
        return queryset
    if user.role == "SELLER":
        return queryset.filter(items__product__seller=user).distinct()
    if user.role == "DELIVERY":
        return queryset.filter(delivery__delivery_partner=user)
    return queryset.filter(user=user)


class OrderListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        paginator = PageNumberPagination()
        orders = visible_orders(request.user)
        page = paginator.paginate_queryset(orders, request, view=self)
        serializer = OrderSerializer(
            page,
            many=True,
            context={"request": request},
        )
        return paginator.get_paginated_response(serializer.data)

    def post(self, request):
        if request.user.role != "CUSTOMER":
            raise PermissionDenied("Only customers can place orders.")

        checkout = CheckoutOrderSerializer(data=request.data)
        checkout.is_valid(raise_exception=True)
        payment_method = checkout.validated_data["payment_method"]

        if payment_method != Payment.Method.COD:
            raise ValidationError(
                "Use the payment checkout endpoint for online payments."
            )

        order, _ = create_order_from_cart(
            user=request.user,
            shipping_address=checkout.validated_data["shipping_address"],
            payment_method=Payment.Method.COD,
            gateway=Payment.Gateway.COD,
            payment_status=Payment.Status.INITIATED,
        )

        order = visible_orders(request.user).get(pk=order.pk)
        return Response(
            OrderSerializer(order, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class OrderDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, request, pk):
        return get_object_or_404(visible_orders(request.user), pk=pk)

    def get(self, request, pk):
        order = self.get_object(request, pk)
        return Response(OrderSerializer(order, context={"request": request}).data)

    def patch(self, request, pk):
        if request.user.role not in ["ADMIN", "SUPER_ADMIN"]:
            raise PermissionDenied("Only administrators can update order status.")

        order = self.get_object(request, pk)
        new_status = request.data.get("status")

        if new_status not in Order.Status.values:
            raise ValidationError({"status": "Choose a valid order status."})
        if new_status == Order.Status.CANCELLED:
            return self.cancel_order(request, order)
        if order.status in [Order.Status.CANCELLED, Order.Status.RETURNED]:
            raise ValidationError("This order can no longer be updated.")

        order.status = new_status
        order.save(update_fields=["status", "updated_at"])
        return Response(OrderSerializer(order, context={"request": request}).data)

    def post(self, request, pk):
        if request.data.get("action") != "cancel":
            raise ValidationError({"action": "Only order cancellation is supported."})

        order = self.get_object(request, pk)
        if (
            request.user.role not in ["ADMIN", "SUPER_ADMIN"]
            and order.user_id != request.user.id
        ):
            raise PermissionDenied("You cannot cancel this order.")

        return self.cancel_order(request, order)

    def cancel_order(self, request, order):
        with transaction.atomic():
            order = Order.objects.select_for_update().get(pk=order.pk)
            if order.status != Order.Status.PENDING:
                raise ValidationError(
                    "Only pending orders can be cancelled."
                )

            items = list(
                order.items.select_related("product").order_by("product_id")
            )
            products = Product.objects.select_for_update().filter(
                pk__in=[item.product_id for item in items]
            ).in_bulk()

            for item in items:
                product = products[item.product_id]
                product.stock += item.quantity
                product.save(update_fields=["stock", "updated_at"])
                StockMovement.objects.create(
                    product=product,
                    movement_type=StockMovement.MovementType.STOCK_IN,
                    quantity=item.quantity,
                    reference=order.order_number,
                    notes="Stock released from a cancelled order.",
                    created_by=request.user,
                )

            order.status = Order.Status.CANCELLED
            order.save(update_fields=["status", "updated_at"])
            order.payments.filter(
                status__in=[
                    Payment.Status.CREATED,
                    Payment.Status.PENDING,
                    Payment.Status.INITIATED,
                ]
            ).update(status=Payment.Status.FAILED)
            if order.payment_status != Order.PaymentStatus.PAID:
                order.payment_status = Order.PaymentStatus.FAILED
                order.save(
                    update_fields=["payment_status", "updated_at"]
                )

        return Response(OrderSerializer(order, context={"request": request}).data)
