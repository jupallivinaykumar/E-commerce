from django.shortcuts import get_object_or_404
from django.db.models import Count, Q

from rest_framework import status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User

from .models import SupportTicket, TicketMessage
from .serializers import (
    SupportTicketCreateSerializer,
    SupportTicketSerializer,
    SupportTicketUpdateSerializer,
    TicketMessageSerializer,
    SupportCustomerSerializer,
)


def accessible_tickets(user):
    queryset = SupportTicket.objects.select_related("user", "order")
    if user.role in [User.Role.ADMIN, User.Role.SUPER_ADMIN, User.Role.SUPPORT]:
        return queryset
    if user.role == User.Role.CUSTOMER:
        return queryset.filter(user=user)
    raise PermissionDenied("You cannot access support tickets.")


class SupportTicketListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        paginator = PageNumberPagination()
        queryset = accessible_tickets(request.user)
        page = paginator.paginate_queryset(queryset, request, view=self)
        return paginator.get_paginated_response(
            SupportTicketSerializer(page, many=True).data
        )

    def post(self, request):
        if request.user.role != User.Role.CUSTOMER:
            raise PermissionDenied("Only customers can open support tickets.")

        serializer = SupportTicketCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.validated_data.get("order")
        if order and order.user_id != request.user.id:
            raise PermissionDenied("You can only attach your own order.")

        ticket = serializer.save(user=request.user)
        return Response(
            SupportTicketSerializer(ticket).data,
            status=status.HTTP_201_CREATED,
        )


class SupportTicketDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_ticket(self, request, pk):
        return get_object_or_404(accessible_tickets(request.user), pk=pk)

    def get(self, request, pk):
        ticket = self.get_ticket(request, pk)
        return Response(SupportTicketSerializer(ticket).data)

    def patch(self, request, pk):
        if request.user.role not in [
            User.Role.ADMIN,
            User.Role.SUPER_ADMIN,
            User.Role.SUPPORT,
        ]:
            raise PermissionDenied("Only support staff can update tickets.")

        ticket = self.get_ticket(request, pk)
        serializer = SupportTicketUpdateSerializer(
            ticket,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(SupportTicketSerializer(ticket).data)


class TicketMessageListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get_ticket(self, request, ticket_id):
        return get_object_or_404(accessible_tickets(request.user), pk=ticket_id)

    def get(self, request, ticket_id):
        ticket = self.get_ticket(request, ticket_id)
        messages = ticket.messages.select_related("user")
        return Response(TicketMessageSerializer(messages, many=True).data)

    def post(self, request, ticket_id):
        ticket = self.get_ticket(request, ticket_id)
        if ticket.status == SupportTicket.Status.CLOSED:
            raise ValidationError("This ticket is closed.")

        serializer = TicketMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        message = serializer.save(ticket=ticket, user=request.user)

        if request.user.role == User.Role.SUPPORT:
            ticket.status = SupportTicket.Status.IN_PROGRESS
            ticket.save(update_fields=["status", "updated_at"])

        return Response(
            TicketMessageSerializer(message).data,
            status=status.HTTP_201_CREATED,
        )


class SupportCustomerListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role not in [
            User.Role.ADMIN,
            User.Role.SUPER_ADMIN,
            User.Role.SUPPORT,
        ]:
            raise PermissionDenied("Only support staff can view customer records.")

        customers = User.objects.filter(
            role=User.Role.CUSTOMER
        ).annotate(total_orders=Count("orders", distinct=True))
        search = request.query_params.get("search", "").strip()
        if search:
            customers = customers.filter(
                Q(username__icontains=search)
                | Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
                | Q(email__icontains=search)
                | Q(phone__icontains=search)
            )

        paginator = PageNumberPagination()
        page = paginator.paginate_queryset(customers.order_by("id"), request, view=self)
        return paginator.get_paginated_response(
            SupportCustomerSerializer(page, many=True).data
        )
