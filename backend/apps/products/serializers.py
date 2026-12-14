
from django.db import transaction
from rest_framework import serializers
from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source="category.name",
        read_only=True,
    )

    seller_name = serializers.CharField(
        source="seller.username",
        read_only=True,
        allow_null=True,
    )
    seller_full_name = serializers.SerializerMethodField()
    seller_email = serializers.CharField(
        source="seller.email",
        read_only=True,
        allow_null=True,
    )
    seller_phone = serializers.CharField(
        source="seller.phone",
        read_only=True,
        allow_null=True,
    )

    class Meta:
        model = Product
        fields = [
            "id",
            "seller",
            "seller_name",
            "seller_full_name",
            "seller_email",
            "seller_phone",
            "category",
            "category_name",
            "name",
            "slug",
            "sku",
            "description",
            "price",
            "compare_at_price",
            "stock",
            "image",
            "is_active",
            "is_featured",
            "approval_status",
            "rejection_reason",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "seller",
            "slug",
            "is_active",
            "approval_status",
            "rejection_reason",
            "created_at",
            "updated_at",
        ]

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Product price must be greater than zero."
            )
        return value

    def get_seller_full_name(self, product):
        if not product.seller:
            return ""
        return product.seller.get_full_name()

    def validate_compare_at_price(self, value):
        if value is not None and value <= 0:
            raise serializers.ValidationError(
                "Compare-at price must be greater than zero."
            )
        return value

    def validate(self, attrs):
        request = self.context.get("request")
        if request and request.user.is_authenticated and request.user.role == "SELLER":
            protected_fields = {
                "seller",
                "is_active",
                "is_featured",
                "approval_status",
                "rejection_reason",
            }
            attempted_fields = protected_fields.intersection(
                self.initial_data.keys()
            )
            if attempted_fields:
                raise serializers.ValidationError({
                    field: "Sellers cannot modify this field."
                    for field in sorted(attempted_fields)
                })

        price = attrs.get(
            "price",
            getattr(self.instance, "price", None),
        )
        compare_price = attrs.get(
            "compare_at_price",
            getattr(self.instance, "compare_at_price", None),
        )

        if compare_price is not None and price is not None:
            if compare_price < price:
                raise serializers.ValidationError({
                    "compare_at_price":
                    "Compare-at price should not be lower than selling price."
                })

        return attrs

    @transaction.atomic
    def update(self, instance, validated_data):
        request = self.context.get("request")
        if (
            request
            and request.user.is_authenticated
            and request.user.role == "SELLER"
        ):
            instance.approval_status = Product.ApprovalStatus.PENDING
            instance.is_active = False
            instance.rejection_reason = ""

        return super().update(instance, validated_data)
