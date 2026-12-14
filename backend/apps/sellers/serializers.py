from rest_framework import serializers

from .models import SellerProfile


class SellerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = SellerProfile
        fields = [
            "id",
            "store_name",
            "business_email",
            "phone",
            "business_address",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "status", "created_at", "updated_at"]


class SellerApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = SellerProfile
        fields = [
            "store_name",
            "business_email",
            "phone",
            "business_address",
        ]


class AdminSellerProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)
    role = serializers.CharField(source="user.role", read_only=True)

    class Meta:
        model = SellerProfile
        fields = [
            "id",
            "user",
            "username",
            "email",
            "role",
            "store_name",
            "business_email",
            "phone",
            "business_address",
            "status",
            "created_at",
        ]
        read_only_fields = fields


class SellerStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=SellerProfile.Status.choices)
