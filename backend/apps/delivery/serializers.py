from rest_framework import serializers

from apps.accounts.models import User
from apps.orders.models import Order
from apps.orders.serializers import OrderItemSerializer

from .models import DeliveryAssignment


class DeliveryAssignmentSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(
        source="order.order_number",
        read_only=True,
    )
    customer_name = serializers.SerializerMethodField()
    customer_email = serializers.EmailField(
        source="order.user.email",
        read_only=True,
        allow_blank=True,
    )
    customer_phone = serializers.CharField(
        source="order.user.phone",
        read_only=True,
        allow_blank=True,
        allow_null=True,
    )
    shipping_address = serializers.CharField(
        source="order.shipping_address",
        read_only=True,
    )
    order_total = serializers.DecimalField(
        source="order.total_amount",
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )
    order_created_at = serializers.DateTimeField(
        source="order.created_at",
        read_only=True,
    )
    items = OrderItemSerializer(source="order.items", many=True, read_only=True)

    class Meta:
        model = DeliveryAssignment
        fields = [
            "id",
            "order",
            "order_number",
            "customer_name",
            "customer_email",
            "customer_phone",
            "shipping_address",
            "order_total",
            "order_created_at",
            "items",
            "delivery_partner",
            "status",
            "tracking_number",
            "assigned_at",
            "delivered_at",
        ]
        read_only_fields = fields

    def get_customer_name(self, obj):
        return obj.order.user.get_full_name() or obj.order.user.username


class DeliveryAssignmentCreateSerializer(serializers.Serializer):
    order = serializers.PrimaryKeyRelatedField(
        queryset=Order.objects.all()
    )
    delivery_partner = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role=User.Role.DELIVERY)
    )


class DeliveryStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=DeliveryAssignment.Status.choices)


class DeliveryUserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "phone"]
        read_only_fields = ["id", "username", "email"]
