import hashlib
import json
from decimal import Decimal

from django.conf import settings
from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.orders.models import Order
from apps.orders.serializers import OrderSerializer
from apps.orders.services import create_order_from_cart

from .gateway import (
    amount_to_paise,
    create_razorpay_order,
    create_razorpay_refund,
    fetch_razorpay_payment,
    verify_checkout_signature,
    verify_webhook_signature,
)
from .models import GatewayWebhookEvent, Payment
from .serializers import (
    PaymentSerializer,
    RazorpayOrderCreateSerializer,
    RazorpayVerificationSerializer,
    RefundRequestSerializer,
)


ADMIN_ROLES = {"ADMIN", "SUPER_ADMIN"}


def payment_queryset_for(user):
    queryset = Payment.objects.select_related("order", "order__user")
    if user.role in ADMIN_ROLES or user.role == "SUPPORT":
        return queryset
    if user.role == "CUSTOMER":
        return queryset.filter(order__user=user)
    raise PermissionDenied("You cannot view these payments.")


def payment_response(payment, request, status_code=status.HTTP_200_OK):
    order = payment.order
    return Response(
        {
            "payment": PaymentSerializer(payment).data,
            "order": OrderSerializer(
                order,
                context={"request": request},
            ).data,
            "key_id": settings.RAZORPAY_KEY_ID,
            "razorpay_order_id": payment.gateway_order_id,
            "amount_paise": amount_to_paise(payment.amount),
            "currency": payment.currency,
        },
        status=status_code,
    )


def start_gateway_order(payment):
    result = create_razorpay_order(payment)
    payment.gateway = Payment.Gateway.RAZORPAY
    payment.gateway_order_id = result["id"]
    payment.gateway_payment_id = None
    payment.gateway_refund_id = ""
    payment.refund_status = Payment.RefundStatus.NONE
    payment.refund_amount = Decimal("0.00")
    payment.method = Payment.Method.RAZORPAY
    payment.status = Payment.Status.PENDING
    payment.gateway_reference = result["id"]
    payment.save(
        update_fields=[
            "gateway",
            "gateway_order_id",
            "gateway_payment_id",
            "gateway_refund_id",
            "refund_status",
            "refund_amount",
            "method",
            "status",
            "gateway_reference",
            "updated_at",
        ]
    )
    payment.order.payment_status = Order.PaymentStatus.PENDING
    payment.order.save(update_fields=["payment_status", "updated_at"])
    return payment


class PaymentListView(ListAPIView):
    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return payment_queryset_for(self.request.user).order_by("-created_at")


class PaymentDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        payment = get_object_or_404(
            payment_queryset_for(request.user),
            pk=pk,
        )
        return Response(PaymentSerializer(payment).data)


class RazorpayOrderCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.role != "CUSTOMER":
            raise PermissionDenied("Only customers can pay for an order.")
        if not settings.RAZORPAY_KEY_ID or not settings.RAZORPAY_KEY_SECRET:
            return Response(
                {"detail": "Razorpay test credentials are not configured."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        serializer = RazorpayOrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        idempotency_key = str(serializer.validated_data["idempotency_key"])

        with transaction.atomic():
            existing = (
                Payment.objects.select_for_update()
                .select_related("order", "order__user")
                .filter(idempotency_key=idempotency_key)
                .first()
            )
            if existing and existing.order.user_id != request.user.id:
                raise PermissionDenied(
                    "This checkout key belongs to another customer."
                )
            if existing:
                if existing.status == Payment.Status.SUCCESS:
                    return payment_response(existing, request)
                if (
                    existing.status in {
                        Payment.Status.CREATED,
                        Payment.Status.PENDING,
                    }
                    and existing.gateway_order_id
                ):
                    return payment_response(existing, request)
                if existing.order.status in {
                    Order.Status.CANCELLED,
                    Order.Status.RETURNED,
                }:
                    raise ValidationError(
                        "This order cannot be paid because it is no longer active."
                    )
                payment = start_gateway_order(existing)
                return payment_response(payment, request)

            order, payment = create_order_from_cart(
                user=request.user,
                shipping_address=serializer.validated_data["shipping_address"],
                payment_method=Payment.Method.RAZORPAY,
                gateway=Payment.Gateway.RAZORPAY,
                payment_status=Payment.Status.CREATED,
                idempotency_key=idempotency_key,
            )
            payment.order = order
            start_gateway_order(payment)

        return payment_response(payment, request, status.HTTP_201_CREATED)


class RazorpayVerificationView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.role != "CUSTOMER":
            raise PermissionDenied("Only customers can verify their payment.")

        serializer = RazorpayVerificationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        if not verify_checkout_signature(
            data["razorpay_order_id"],
            data["razorpay_payment_id"],
            data["razorpay_signature"],
        ):
            raise ValidationError({"signature": "Invalid payment signature."})

        payment = get_object_or_404(
            Payment.objects.select_related("order", "order__user"),
            gateway_order_id=data["razorpay_order_id"],
            order__user=request.user,
            gateway=Payment.Gateway.RAZORPAY,
        )
        if payment.status == Payment.Status.SUCCESS:
            if payment.gateway_payment_id != data["razorpay_payment_id"]:
                raise ValidationError(
                    "This order has already been paid with another payment."
                )
            return payment_response(payment, request)

        gateway_payment = fetch_razorpay_payment(data["razorpay_payment_id"])
        if (
            gateway_payment.get("id") != data["razorpay_payment_id"]
            or gateway_payment.get("order_id") != payment.gateway_order_id
            or gateway_payment.get("amount") != amount_to_paise(payment.amount)
            or gateway_payment.get("currency") != payment.currency
        ):
            raise ValidationError(
                "Razorpay payment details do not match this order."
            )

        gateway_status = gateway_payment.get("status")
        if gateway_status == "failed":
            payment = self.mark_failed(payment)
            return payment_response(payment, request)
        if gateway_status != "captured":
            return payment_response(payment, request, status.HTTP_202_ACCEPTED)

        with transaction.atomic():
            payment = Payment.objects.select_for_update().select_related(
                "order",
                "order__user",
            ).get(pk=payment.pk)
            if payment.status != Payment.Status.REFUNDED:
                payment.gateway_payment_id = data["razorpay_payment_id"]
                payment.method = payment_method_from_gateway(
                    gateway_payment.get("method")
                )
                payment.status = Payment.Status.SUCCESS
                payment.save(
                    update_fields=[
                        "gateway_payment_id",
                        "method",
                        "status",
                        "updated_at",
                    ]
                )
                payment.order.payment_status = Order.PaymentStatus.PAID
                payment.order.save(
                    update_fields=["payment_status", "updated_at"]
                )
        return payment_response(payment, request)

    @staticmethod
    def mark_failed(payment):
        with transaction.atomic():
            payment = Payment.objects.select_for_update().select_related(
                "order"
            ).get(pk=payment.pk)
            if payment.status not in {
                Payment.Status.SUCCESS,
                Payment.Status.REFUNDED,
            }:
                payment.status = Payment.Status.FAILED
                payment.save(update_fields=["status", "updated_at"])
                payment.order.payment_status = Order.PaymentStatus.FAILED
                payment.order.save(
                    update_fields=["payment_status", "updated_at"]
                )
            return payment


class PaymentFailureView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != "CUSTOMER":
            raise PermissionDenied("Only the customer can update this payment.")
        payment = get_object_or_404(
            Payment.objects.select_related("order"),
            pk=pk,
            order__user=request.user,
            gateway=Payment.Gateway.RAZORPAY,
        )
        RazorpayVerificationView.mark_failed(payment)
        payment.refresh_from_db()
        return Response(PaymentSerializer(payment).data)


class PaymentRetryView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != "CUSTOMER":
            raise PermissionDenied("Only customers can retry a payment.")
        if not settings.RAZORPAY_KEY_ID or not settings.RAZORPAY_KEY_SECRET:
            return Response(
                {"detail": "Razorpay test credentials are not configured."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        with transaction.atomic():
            payment = get_object_or_404(
                Payment.objects.select_for_update().select_related(
                    "order",
                    "order__user",
                ),
                pk=pk,
                order__user=request.user,
                gateway=Payment.Gateway.RAZORPAY,
            )
            if (
                payment.status in {
                    Payment.Status.CREATED,
                    Payment.Status.PENDING,
                }
                and payment.gateway_order_id
            ):
                return payment_response(payment, request)
            if payment.status != Payment.Status.FAILED:
                raise ValidationError(
                    "Only pending or failed payments can be retried."
                )
            if payment.order.status in {
                Order.Status.CANCELLED,
                Order.Status.RETURNED,
            }:
                raise ValidationError(
                    "This order is no longer available for payment."
                )
            payment = start_gateway_order(payment)
        return payment_response(payment, request)


def payment_method_from_gateway(method):
    return {
        "card": Payment.Method.CARD,
        "upi": Payment.Method.UPI,
        "netbanking": Payment.Method.NET_BANKING,
        "wallet": Payment.Method.WALLET,
    }.get(method, Payment.Method.OTHER)


class PaymentRefundView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if request.user.role not in ADMIN_ROLES:
            raise PermissionDenied(
                "Only Admin or Super Admin can initiate refunds."
            )
        serializer = RefundRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        with transaction.atomic():
            payment = get_object_or_404(
                Payment.objects.select_for_update().select_related(
                    "order",
                    "order__user",
                ),
                pk=pk,
                gateway=Payment.Gateway.RAZORPAY,
            )
            if payment.status == Payment.Status.REFUNDED:
                return Response(PaymentSerializer(payment).data)
            if payment.refund_status == Payment.RefundStatus.PENDING:
                return Response(PaymentSerializer(payment).data)
            if (
                payment.status != Payment.Status.SUCCESS
                or not payment.gateway_payment_id
            ):
                raise ValidationError(
                    "Only successful Razorpay payments can be refunded."
                )

            refund = create_razorpay_refund(
                payment,
                serializer.validated_data.get("reason", ""),
            )
            payment.gateway_refund_id = refund.get("id", "")
            payment.refund_status = (
                Payment.RefundStatus.PROCESSED
                if refund.get("status") == "processed"
                else Payment.RefundStatus.PENDING
            )
            if payment.refund_status == Payment.RefundStatus.PROCESSED:
                payment.refund_amount = payment.amount
                payment.status = Payment.Status.REFUNDED
                payment.order.payment_status = Order.PaymentStatus.REFUNDED
                payment.order.save(
                    update_fields=["payment_status", "updated_at"]
                )
            payment.save(
                update_fields=[
                    "gateway_refund_id",
                    "refund_status",
                    "refund_amount",
                    "status",
                    "updated_at",
                ]
            )
        return Response(PaymentSerializer(payment).data)


class RazorpayWebhookView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        signature = request.headers.get("X-Razorpay-Signature", "")
        if not verify_webhook_signature(request.body, signature):
            return Response(
                {"detail": "Invalid webhook signature."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            payload = json.loads(request.body.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            return Response(
                {"detail": "Invalid webhook JSON."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        event_type = payload.get("event")
        event_id = request.headers.get("X-Razorpay-Event-Id") or hashlib.sha256(
            request.body
        ).hexdigest()
        with transaction.atomic():
            event, created = GatewayWebhookEvent.objects.get_or_create(
                event_id=event_id,
                defaults={"event_type": event_type or "unknown"},
            )
            if not created:
                return Response({"detail": "Webhook already processed."})
            self.process_event(event_type, payload)

        return Response({"detail": "Webhook processed."})

    @staticmethod
    def process_event(event_type, payload):
        payload_data = payload.get("payload", {})
        if event_type in {"payment.captured", "payment.failed"}:
            entity = (
                payload_data.get("payment", {})
                .get("entity", {})
            )
            order_id = entity.get("order_id")
            payment_id = entity.get("id")
            payment = Payment.objects.select_for_update().select_related(
                "order"
            ).filter(
                gateway_order_id=order_id,
                gateway=Payment.Gateway.RAZORPAY,
            ).first()
            if not payment:
                return

            if event_type == "payment.captured":
                if (
                    entity.get("amount") != amount_to_paise(payment.amount)
                    or entity.get("currency") != payment.currency
                    or not payment_id
                ):
                    raise ValidationError(
                        "Captured payment does not match the recorded order."
                    )
                if payment.status != Payment.Status.REFUNDED:
                    payment.gateway_payment_id = payment_id
                    payment.method = payment_method_from_gateway(
                        entity.get("method")
                    )
                    payment.status = Payment.Status.SUCCESS
                    payment.order.payment_status = Order.PaymentStatus.PAID
                    payment.order.save(
                        update_fields=["payment_status", "updated_at"]
                    )
            elif payment.status not in {
                Payment.Status.SUCCESS,
                Payment.Status.REFUNDED,
            }:
                payment.status = Payment.Status.FAILED
                payment.order.payment_status = Order.PaymentStatus.FAILED
                payment.order.save(
                    update_fields=["payment_status", "updated_at"]
                )
            payment.save()
            return

        if event_type in {"refund.processed", "refund.failed"}:
            entity = payload_data.get("refund", {}).get("entity", {})
            payment = Payment.objects.select_for_update().select_related(
                "order"
            ).filter(
                gateway_payment_id=entity.get("payment_id"),
                gateway=Payment.Gateway.RAZORPAY,
            ).first()
            if not payment:
                return

            payment.gateway_refund_id = entity.get("id", "")
            if event_type == "refund.failed":
                payment.refund_status = Payment.RefundStatus.FAILED
            else:
                refund_amount = Decimal(entity.get("amount", 0)) / 100
                payment.refund_amount += refund_amount
                payment.refund_status = Payment.RefundStatus.PROCESSED
                if payment.refund_amount >= payment.amount:
                    payment.status = Payment.Status.REFUNDED
                    payment.order.payment_status = Order.PaymentStatus.REFUNDED
                    payment.order.save(
                        update_fields=["payment_status", "updated_at"]
                    )
            payment.save()
