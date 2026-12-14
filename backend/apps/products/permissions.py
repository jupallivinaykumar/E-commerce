
from rest_framework.permissions import BasePermission, SAFE_METHODS


class ProductPermission(BasePermission):
    message = "You do not have permission to manage this product."

    def has_permission(self, request, view):
        admin_actions = {"approve", "reject", "set_availability"}
        if getattr(view, "action", None) in admin_actions:
            return (
                request.user.is_authenticated
                and request.user.role in {"ADMIN", "SUPER_ADMIN"}
            )

        if request.method in SAFE_METHODS:
            return True

        user = request.user

        if not user.is_authenticated:
            return False

        return user.role in [
            "SELLER",
            "ADMIN",
            "SUPER_ADMIN",
        ]

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True

        user = request.user

        if user.role in ["ADMIN", "SUPER_ADMIN"]:
            return True

        if user.role == "SELLER":
            return obj.seller_id == user.id

        return False
