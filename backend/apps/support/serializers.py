from rest_framework import serializers

from apps.accounts.models import User

from .models import SupportTicket, TicketMessage


class SupportTicketSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(
        source="user.username",
        read_only=True,
    )
    customer_email = serializers.EmailField(
        source="user.email",
        read_only=True,
        allow_blank=True,
    )
    message_count = serializers.SerializerMethodField()

    class Meta:
        model = SupportTicket
        fields = [
            "id",
            "ticket_number",
            "user",
            "customer_name",
            "customer_email",
            "order",
            "subject",
            "description",
            "status",
            "priority",
            "message_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "ticket_number",
            "user",
            "customer_name",
            "status",
            "priority",
            "message_count",
            "created_at",
            "updated_at",
        ]

    def get_message_count(self, obj):
        return obj.messages.count()


class SupportTicketUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportTicket
        fields = ["status", "priority"]


class SupportTicketCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportTicket
        fields = ["order", "subject", "description"]


class TicketMessageSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = TicketMessage
        fields = ["id", "ticket", "user", "username", "message", "created_at"]
        read_only_fields = ["id", "ticket", "user", "username", "created_at"]

    def validate_message(self, value):
        if not value.strip():
            raise serializers.ValidationError("Message cannot be empty.")
        return value.strip()


class SupportCustomerSerializer(serializers.ModelSerializer):
    total_orders = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "first_name",
            "last_name",
            "email",
            "phone",
            "total_orders",
            "is_active",
            "date_joined",
        ]
        read_only_fields = fields
