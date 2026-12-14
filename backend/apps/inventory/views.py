from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.generics import ListAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.products.models import Product

from .models import StockMovement
from .serializers import (
    InventoryProductSerializer,
    StockChangeSerializer,
    StockMovementSerializer,
)


class InventoryProductListView(ListAPIView):
    serializer_class = InventoryProductSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = Product.objects.select_related("category")

        if user.role in ["ADMIN", "SUPER_ADMIN"]:
            return queryset
        if user.role == "SELLER":
            return queryset.filter(seller=user)
        raise PermissionDenied("You cannot view inventory.")


class StockMovementListView(ListAPIView):
    serializer_class = StockMovementSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = StockMovement.objects.select_related(
            "product",
            "created_by",
        )

        if user.role in ["ADMIN", "SUPER_ADMIN"]:
            return queryset
        if user.role == "SELLER":
            return queryset.filter(product__seller=user)
        raise PermissionDenied("You cannot view stock movements.")


class StockChangeView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.role not in ["ADMIN", "SUPER_ADMIN", "SELLER"]:
            raise PermissionDenied("You cannot change inventory.")

        serializer = StockChangeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        values = serializer.validated_data

        with transaction.atomic():
            product = get_object_or_404(
                Product.objects.select_for_update(),
                pk=values["product_id"],
            )
            if (
                request.user.role == "SELLER"
                and product.seller_id != request.user.id
            ):
                raise PermissionDenied("You cannot change another seller's stock.")

            movement_type = values["movement_type"]
            quantity = values["quantity"]

            if movement_type == StockMovement.MovementType.STOCK_IN:
                product.stock += quantity
                movement_quantity = quantity
            elif movement_type == StockMovement.MovementType.STOCK_OUT:
                if quantity > product.stock:
                    raise ValidationError(
                        {"quantity": "Stock out cannot exceed available inventory."}
                    )
                product.stock -= quantity
                movement_quantity = quantity
            else:
                movement_quantity = abs(quantity - product.stock)
                if movement_quantity == 0:
                    raise ValidationError(
                        {"quantity": "The adjustment matches current stock."}
                    )
                product.stock = quantity

            product.save(update_fields=["stock", "updated_at"])
            movement = StockMovement.objects.create(
                product=product,
                movement_type=movement_type,
                quantity=movement_quantity,
                reference=values.get("reference", ""),
                notes=values.get("notes", ""),
                created_by=request.user,
            )

        return Response({
            "product": InventoryProductSerializer(product).data,
            "movement": StockMovementSerializer(movement).data,
        })
