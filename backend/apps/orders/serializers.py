from decimal import Decimal

from rest_framework import serializers

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = [
            "id",
            "product",
            "product_name",
            "unit_price",
            "quantity",
            "line_total",
        ]
        read_only_fields = fields


class OrderSerializer(serializers.ModelSerializer):
    items = serializers.SerializerMethodField()
    user_email = serializers.EmailField(source="user.email", read_only=True)
    subtotal = serializers.SerializerMethodField()
    shipping_fee = serializers.SerializerMethodField()
    total_amount = serializers.SerializerMethodField()

    def get_visible_items(self, obj):
        request = self.context.get("request")
        items = list(obj.items.all())
        if request and request.user.role == "SELLER":
            items = [
                item for item in items
                if item.product.seller_id == request.user.id
            ]
        return items

    def get_items(self, obj):
        return OrderItemSerializer(
            self.get_visible_items(obj),
            many=True,
            context=self.context,
        ).data

    def get_subtotal(self, obj):
        request = self.context.get("request")
        if request and request.user.role == "SELLER":
            return str(sum(
                (item.line_total for item in self.get_visible_items(obj)),
                Decimal("0.00"),
            ))
        return str(obj.subtotal)

    def get_shipping_fee(self, obj):
        request = self.context.get("request")
        return (
            "0.00"
            if request and request.user.role == "SELLER"
            else str(obj.shipping_fee)
        )

    def get_total_amount(self, obj):
        request = self.context.get("request")
        if request and request.user.role == "SELLER":
            return self.get_subtotal(obj)
        return str(obj.total_amount)

    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "user",
            "user_email",
            "status",
            "payment_status",
            "subtotal",
            "shipping_fee",
            "total_amount",
            "shipping_address",
            "items",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields


class CheckoutOrderSerializer(serializers.Serializer):
    shipping_address = serializers.CharField(trim_whitespace=True)
    payment_method = serializers.ChoiceField(
        choices=("COD", "CARD", "UPI", "NET_BANKING")
    )

    def validate_shipping_address(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "A delivery address is required."
            )
        return value.strip()
