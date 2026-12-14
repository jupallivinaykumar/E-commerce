from decimal import Decimal

from django.contrib.auth import get_user_model
from django.db.models import Count, DecimalField, Q, Sum, Value
from django.db.models.functions import Coalesce
from django.contrib.admin.models import LogEntry
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import AdminUserSerializer
from .permissions import IsSuperAdmin
from .serializers import (
    SuperAdminAccountStatusSerializer,
    SuperAdminPasswordResetSerializer,
    SuperAdminUserSerializer,
)

User = get_user_model()
ADMIN_ROLES = [User.Role.ADMIN, User.Role.SUPER_ADMIN]


def managed_users(user):
    queryset = User.objects.annotate(
        total_orders=Count("orders", distinct=True),
        total_order_value=Coalesce(
            Sum("orders__total_amount"),
            Value(Decimal("0.00")),
            output_field=DecimalField(max_digits=12, decimal_places=2),
        ),
    )
    if user.role == User.Role.SUPER_ADMIN:
        return queryset
    if user.role == User.Role.ADMIN:
        return queryset.filter(role=User.Role.CUSTOMER)
    raise PermissionDenied("Only administrators can manage user accounts.")


class AdminUserListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        queryset = managed_users(request.user).order_by("id")
        role = request.query_params.get("role")
        if role:
            queryset = queryset.filter(role=role)
        paginator = PageNumberPagination()
        page = paginator.paginate_queryset(queryset, request, view=self)
        return paginator.get_paginated_response(
            AdminUserSerializer(page, many=True).data
        )

    def post(self, request):
        if request.user.role not in ADMIN_ROLES:
            raise PermissionDenied("Only administrators can create accounts.")

        serializer = AdminUserSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        role = serializer.validated_data.get("role", User.Role.CUSTOMER)

        if request.user.role == User.Role.ADMIN and role != User.Role.CUSTOMER:
            raise PermissionDenied("Admins can create customer accounts only.")
        if role == User.Role.SELLER:
            raise PermissionDenied(
                "Seller accounts must be created through seller approval."
            )
        if role == User.Role.SUPER_ADMIN:
            raise PermissionDenied(
                "Super Admin accounts cannot be created through this endpoint."
            )

        user = serializer.save()
        return Response(
            AdminUserSerializer(user).data,
            status=status.HTTP_201_CREATED,
        )


class AdminUserDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_user(self, request, pk):
        return get_object_or_404(managed_users(request.user), pk=pk)

    def get(self, request, pk):
        return Response(AdminUserSerializer(self.get_user(request, pk)).data)

    def patch(self, request, pk):
        user = self.get_user(request, pk)
        if user.role == User.Role.SUPER_ADMIN:
            raise PermissionDenied("Super Admin accounts cannot be edited here.")
        if request.data.get("role") == User.Role.SUPER_ADMIN:
            raise PermissionDenied(
                "Users cannot be promoted to Super Admin through this endpoint."
            )
        if (
            request.user.role == User.Role.ADMIN
            and request.data.get("role", user.role) != User.Role.CUSTOMER
        ):
            raise PermissionDenied("Admins can manage customer accounts only.")
        if (
            request.user.role == User.Role.SUPER_ADMIN
            and user.pk == request.user.pk
            and request.data.get("role", user.role) != user.role
        ):
            raise PermissionDenied("You cannot change your own administrator role.")

        serializer = AdminUserSerializer(
            user,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)

        serializer.save()
        return Response(serializer.data)


MANAGED_SUPERADMIN_ROLES = [
    User.Role.ADMIN,
    User.Role.SELLER,
    User.Role.CUSTOMER,
    User.Role.DELIVERY,
    User.Role.SUPPORT,
]


def superadmin_managed_users():
    return User.objects.filter(role__in=MANAGED_SUPERADMIN_ROLES).order_by("id")


class SuperAdminUserListCreateView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        users = superadmin_managed_users()
        role = request.query_params.get("role")
        status_filter = request.query_params.get("account_status")
        search = request.query_params.get("search", "").strip()

        if role:
            if role not in MANAGED_SUPERADMIN_ROLES:
                return Response(
                    {"role": "Choose a valid user role."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            users = users.filter(role=role)

        if status_filter:
            if status_filter not in User.AccountStatus.values:
                return Response(
                    {"account_status": "Choose a valid account status."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            users = users.filter(account_status=status_filter)

        if search:
            users = users.filter(
                Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
                | Q(username__icontains=search)
                | Q(email__icontains=search)
            )

        paginator = PageNumberPagination()
        page = paginator.paginate_queryset(users, request, view=self)
        serializer = SuperAdminUserSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    def post(self, request):
        serializer = SuperAdminUserSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            SuperAdminUserSerializer(user).data,
            status=status.HTTP_201_CREATED,
        )


class SuperAdminUserDetailView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get_user(self, pk):
        return get_object_or_404(superadmin_managed_users(), pk=pk)

    def get(self, request, pk):
        return Response(SuperAdminUserSerializer(self.get_user(pk)).data)

    def patch(self, request, pk):
        user = self.get_user(pk)
        serializer = SuperAdminUserSerializer(
            user,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)
        updated_user = serializer.save()
        return Response(SuperAdminUserSerializer(updated_user).data)

    def put(self, request, pk):
        user = self.get_user(pk)
        serializer = SuperAdminUserSerializer(user, data=request.data)
        serializer.is_valid(raise_exception=True)
        updated_user = serializer.save()
        return Response(SuperAdminUserSerializer(updated_user).data)

    def delete(self, request, pk):
        user = self.get_user(pk)
        if user.pk == request.user.pk or user.role == User.Role.SUPER_ADMIN:
            raise PermissionDenied("This account cannot be deactivated here.")
        user.account_status = User.AccountStatus.INACTIVE
        user.is_active = False
        user.save(update_fields=["account_status", "is_active", "updated_at"])
        return Response(
            SuperAdminUserSerializer(user).data,
            status=status.HTTP_200_OK,
        )


class SuperAdminUserStatusView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def patch(self, request, pk):
        user = get_object_or_404(superadmin_managed_users(), pk=pk)
        serializer = SuperAdminAccountStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user.account_status = serializer.validated_data["account_status"]
        user.is_active = user.account_status == User.AccountStatus.ACTIVE
        user.save(update_fields=["account_status", "is_active", "updated_at"])
        return Response(SuperAdminUserSerializer(user).data)


class SuperAdminUserPasswordView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def post(self, request, pk):
        user = get_object_or_404(superadmin_managed_users(), pk=pk)
        serializer = SuperAdminPasswordResetSerializer(
            data=request.data,
            context={"user": user},
        )
        serializer.is_valid(raise_exception=True)
        user.set_password(serializer.validated_data["password"])
        user.save(update_fields=["password", "updated_at"])
        return Response(
            {"detail": "Password changed successfully."},
            status=status.HTTP_200_OK,
        )


class AdminAuditLogView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != User.Role.SUPER_ADMIN:
            raise PermissionDenied("Only super admins can view audit logs.")

        paginator = PageNumberPagination()
        entries = LogEntry.objects.select_related(
            "user",
            "content_type",
        ).order_by("-action_time")
        page = paginator.paginate_queryset(entries, request, view=self)
        results = [
            {
                "id": entry.pk,
                "user": entry.user.get_username(),
                "content_type": (
                    f"{entry.content_type.app_label}.{entry.content_type.model}"
                    if entry.content_type
                    else "unknown"
                ),
                "object": entry.object_repr,
                "action": entry.get_action_flag_display(),
                "change_message": entry.change_message,
                "date": entry.action_time,
            }
            for entry in page
        ]
        return paginator.get_paginated_response(results)
