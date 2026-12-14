from rest_framework import serializers

from apps.products.models import Product
from .models import StockMovement


class InventoryProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source="category.name",
        read_only=True,
    )

    class Meta:
        model = Product
        fields = ["id", "name", "sku", "category_name", "stock", "is_active"]


class StockMovementSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source="product.name",
        read_only=True,
    )
    created_by_name = serializers.CharField(
        source="created_by.username",
        read_only=True,
    )

    class Meta:
        model = StockMovement
        fields = [
            "id",
            "product",
            "product_name",
            "movement_type",
            "quantity",
            "reference",
            "notes",
            "created_by",
            "created_by_name",
            "created_at",
        ]
        read_only_fields = ["id", "created_by", "created_at"]


class StockChangeSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(min_value=1)
    movement_type = serializers.ChoiceField(
        choices=StockMovement.MovementType.choices
    )
    quantity = serializers.IntegerField(min_value=0)
    reference = serializers.CharField(required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        if (
            attrs["movement_type"] != StockMovement.MovementType.ADJUSTMENT
            and attrs["quantity"] == 0
        ):
            raise serializers.ValidationError(
                {"quantity": "Stock in/out quantities must be greater than zero."}
            )
        return attrs
