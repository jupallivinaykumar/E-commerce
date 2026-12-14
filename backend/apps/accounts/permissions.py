
from rest_framework.permissions import BasePermission

from .models import User


class IsSuperAdmin(BasePermission):
    message = "Only Super Admin users can access this resource."

    def has_permission(self, request, view):
        user = request.user

        return (
            user
            and user.is_authenticated
            and user.role == User.Role.SUPER_ADMIN
        )


class HasRole(BasePermission):
    allowed_roles = ()

    def has_permission(self, request, view):
        user = request.user

        return (
            user
            and user.is_authenticated
            and user.role in self.allowed_roles
        )


class IsCustomer(HasRole):
    allowed_roles = ("CUSTOMER",)


class IsSeller(HasRole):
    allowed_roles = ("SELLER",)


class IsDeliveryPartner(HasRole):
    allowed_roles = ("DELIVERY",)


class IsSupportAgent(HasRole):
    allowed_roles = ("SUPPORT",)


class IsAdmin(HasRole):
    allowed_roles = ("ADMIN", "SUPER_ADMIN")
