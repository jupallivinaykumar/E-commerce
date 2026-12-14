
from django.db import transaction
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response

from .models import Product
from .serializers import ProductSerializer
from .permissions import ProductPermission
from .filters import ProductFilter


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [ProductPermission]

    parser_classes = [
        MultiPartParser,
        FormParser,
        JSONParser,
    ]

    filterset_class = ProductFilter

    search_fields = [
        "name",
        "description",
        "sku",
        "category__name",
        "seller__username",
        "seller__email",
        "seller__first_name",
        "seller__last_name",
    ]

    ordering_fields = [
        "price",
        "created_at",
        "name",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):
        queryset = Product.objects.select_related(
            "category",
            "seller",
        )

        user = self.request.user

        # Admins can see inactive products too.
        if user.is_authenticated and user.role in [
            "ADMIN",
            "SUPER_ADMIN",
        ]:
            return queryset

        if user.is_authenticated and user.role == "SELLER":
            return queryset.filter(seller=user)

        return queryset.filter(
            approval_status=Product.ApprovalStatus.APPROVED,
            is_active=True,
            category__is_active=True,
        )

    def perform_create(self, serializer):
        user = self.request.user

        if user.role == "SELLER":
            serializer.save(
                seller=user,
                approval_status=Product.ApprovalStatus.PENDING,
                is_active=False,
                rejection_reason="",
            )
        else:
            serializer.save(
                seller=None,
                approval_status=Product.ApprovalStatus.APPROVED,
                is_active=True,
                rejection_reason="",
            )

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        with transaction.atomic():
            product = self.get_object()
            product.approval_status = Product.ApprovalStatus.APPROVED
            product.rejection_reason = ""
            product.save(
                update_fields=[
                    "approval_status",
                    "rejection_reason",
                    "updated_at",
                ]
            )

        return Response(self.get_serializer(product).data)

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        reason = request.data.get("rejection_reason", "")
        if not isinstance(reason, str) or not reason.strip():
            return Response(
                {"rejection_reason": "A rejection reason is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            product = self.get_object()
            product.approval_status = Product.ApprovalStatus.REJECTED
            product.is_active = False
            product.rejection_reason = reason.strip()
            product.save(
                update_fields=[
                    "approval_status",
                    "is_active",
                    "rejection_reason",
                    "updated_at",
                ]
            )

        return Response(self.get_serializer(product).data)

    @action(detail=True, methods=["patch"], url_path="availability")
    def set_availability(self, request, pk=None):
        is_active = request.data.get("is_active")
        if not isinstance(is_active, bool):
            return Response(
                {"is_active": "A boolean value is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            product = self.get_object()
            if (
                is_active
                and product.approval_status != Product.ApprovalStatus.APPROVED
            ):
                return Response(
                    {"detail": "Only approved products can be activated."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            product.is_active = is_active
            product.save(update_fields=["is_active", "updated_at"])

        return Response(self.get_serializer(product).data)
