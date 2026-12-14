from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User
from apps.orders.models import Order

from .models import DeliveryAssignment
from .serializers import (
    DeliveryAssignmentCreateSerializer,
    DeliveryAssignmentSerializer,
    DeliveryStatusSerializer,
    DeliveryUserProfileSerializer,
)


class DeliveryAssignmentListView(APIView):
    permission_classes = [IsAuthenticated]

    def get_queryset(self, user):
        queryset = DeliveryAssignment.objects.select_related(
            "order__user",
            "delivery_partner",
        ).prefetch_related("order__items")
        if user.role in [User.Role.ADMIN, User.Role.SUPER_ADMIN]:
            return queryset
        if user.role == User.Role.DELIVERY:
            return queryset.filter(delivery_partner=user)
        raise PermissionDenied("You cannot view delivery assignments.")

    def get(self, request):
        assignments = self.get_queryset(request.user)
        serializer = DeliveryAssignmentSerializer(assignments, many=True)
        return Response(serializer.data)

    def post(self, request):
        if request.user.role not in [User.Role.ADMIN, User.Role.SUPER_ADMIN]:
            raise PermissionDenied("Only administrators can assign deliveries.")

        serializer = DeliveryAssignmentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.validated_data["order"]
        partner = serializer.validated_data["delivery_partner"]

        if order.status in [Order.Status.CANCELLED, Order.Status.RETURNED]:
            raise ValidationError("This order cannot be assigned for delivery.")

        assignment, created = DeliveryAssignment.objects.get_or_create(
            order=order,
            defaults={"delivery_partner": partner},
        )
        if not created:
            raise ValidationError("This order already has a delivery assignment.")

        return Response(
            DeliveryAssignmentSerializer(assignment).data,
            status=status.HTTP_201_CREATED,
        )


class DeliveryAssignmentDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_assignment(self, request, pk):
        assignment = get_object_or_404(
            DeliveryAssignment.objects.select_related(
                "order__user",
                "delivery_partner",
            ).prefetch_related("order__items"),
            pk=pk,
        )
        if (
            request.user.role not in [User.Role.ADMIN, User.Role.SUPER_ADMIN]
            and assignment.delivery_partner_id != request.user.id
        ):
            raise PermissionDenied("You cannot view this delivery.")
        return assignment

    def get(self, request, pk):
        assignment = self.get_assignment(request, pk)
        return Response(DeliveryAssignmentSerializer(assignment).data)

    def patch(self, request, pk):
        assignment = self.get_assignment(request, pk)

        serializer = DeliveryStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data["status"]

        transitions = {
            DeliveryAssignment.Status.ASSIGNED: {
                DeliveryAssignment.Status.PICKED_UP,
                DeliveryAssignment.Status.FAILED,
            },
            DeliveryAssignment.Status.PICKED_UP: {
                DeliveryAssignment.Status.IN_TRANSIT,
                DeliveryAssignment.Status.FAILED,
            },
            DeliveryAssignment.Status.IN_TRANSIT: {
                DeliveryAssignment.Status.DELIVERED,
                DeliveryAssignment.Status.FAILED,
            },
        }
        if new_status not in transitions.get(assignment.status, set()):
            raise ValidationError("This delivery status transition is not allowed.")

        with transaction.atomic():
            assignment.status = new_status
            assignment.delivered_at = (
                timezone.now()
                if new_status == DeliveryAssignment.Status.DELIVERED
                else None
            )
            assignment.save(update_fields=["status", "delivered_at"])
            if new_status == DeliveryAssignment.Status.DELIVERED:
                Order.objects.filter(pk=assignment.order_id).update(
                    status=Order.Status.DELIVERED
                )

        return Response(DeliveryAssignmentSerializer(assignment).data)


class DeliveryProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != User.Role.DELIVERY:
            raise PermissionDenied("Only delivery partners can view this profile.")
        return Response(DeliveryUserProfileSerializer(request.user).data)

    def patch(self, request):
        if request.user.role != User.Role.DELIVERY:
            raise PermissionDenied("Only delivery partners can edit this profile.")
        serializer = DeliveryUserProfileSerializer(
            request.user,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
