from rest_framework import serializers

from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(
        source="order.order_number",
        read_only=True,
    )
    customer_id = serializers.IntegerField(
        source="order.user_id",
        read_only=True,
    )
    customer_email = serializers.EmailField(
        source="order.user.email",
        read_only=True,
    )
    payment_method = serializers.CharField(
        source="method",
        read_only=True,
    )

    class Meta:
        model = Payment
        fields = [
            "id",
            "order",
            "order_number",
            "customer_id",
            "customer_email",
            "transaction_id",
            "amount",
            "currency",
            "method",
            "payment_method",
            "status",
            "gateway",
            "gateway_reference",
            "gateway_order_id",
            "gateway_payment_id",
            "gateway_refund_id",
            "refund_status",
            "refund_amount",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields


class RazorpayOrderCreateSerializer(serializers.Serializer):
    shipping_address = serializers.CharField(trim_whitespace=True)
    idempotency_key = serializers.UUIDField()

    def validate_shipping_address(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "A delivery address is required."
            )
        return value.strip()


class RazorpayVerificationSerializer(serializers.Serializer):
    razorpay_order_id = serializers.CharField(max_length=100)
    razorpay_payment_id = serializers.CharField(max_length=100)
    razorpay_signature = serializers.CharField(max_length=256)


class RefundRequestSerializer(serializers.Serializer):
    reason = serializers.CharField(
        max_length=200,
        required=False,
        allow_blank=True,
    )
