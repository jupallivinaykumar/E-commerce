import hashlib
import hmac
import json
from decimal import Decimal
from unittest.mock import patch

from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.cart.models import Cart, CartItem
from apps.categories.models import Category
from apps.orders.models import Order
from apps.payments.models import GatewayWebhookEvent, Payment
from apps.products.models import Product


@override_settings(
    RAZORPAY_KEY_ID="rzp_test_public",
    RAZORPAY_KEY_SECRET="test_secret",
    RAZORPAY_WEBHOOK_SECRET="test_webhook_secret",
)
class RazorpayPaymentApiTests(TestCase):
    def setUp(self):
        self.customer = User.objects.create_user(
            username="payment-customer",
            email="payment-customer@example.com",
            password="SecurePass123!",
            role=User.Role.CUSTOMER,
        )
        self.other_customer = User.objects.create_user(
            username="payment-customer-two",
            email="payment-customer-two@example.com",
            password="SecurePass123!",
            role=User.Role.CUSTOMER,
        )
        self.admin = User.objects.create_user(
            username="payment-admin",
            email="payment-admin@example.com",
            password="SecurePass123!",
            role=User.Role.ADMIN,
            is_staff=True,
        )
        self.category = Category.objects.create(
            name="Payment Products",
            slug="payment-products",
            is_active=True,
        )
        self.product = Product.objects.create(
            category=self.category,
            name="Payment Test Product",
            sku="PAYMENT-TEST-001",
            price=Decimal("125.50"),
            stock=8,
            is_active=True,
            approval_status=Product.ApprovalStatus.APPROVED,
        )
        self.cart = Cart.objects.create(user=self.customer)
        CartItem.objects.create(
            cart=self.cart,
            product=self.product,
            quantity=2,
        )
        self.client = APIClient()
        self.client.force_authenticate(self.customer)
        self.checkout_key = "438b45dd-58bb-4dcf-934e-cbcfe1d87710"
        self.checkout_payload = {
            "shipping_address": "10 Payment Road, Test City",
            "idempotency_key": self.checkout_key,
        }

    def start_online_payment(self, gateway_order_id="order_test_001"):
        with patch(
            "apps.payments.views.create_razorpay_order",
            return_value={"id": gateway_order_id},
        ):
            response = self.client.post(
                "/api/payments/razorpay/orders/",
                self.checkout_payload,
                format="json",
            )
        self.assertIn(response.status_code, (200, 201), response.data)
        return response

    def test_create_payment_uses_server_total_and_is_idempotent(self):
        response = self.start_online_payment()

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["amount_paise"], 25100)
        self.assertEqual(response.data["order"]["total_amount"], "251.00")
        self.assertEqual(response.data["key_id"], "rzp_test_public")
        self.assertEqual(self.customer.orders.count(), 1)
        self.assertEqual(Product.objects.get(pk=self.product.pk).stock, 6)
        self.assertFalse(CartItem.objects.filter(cart=self.cart).exists())
        self.assertEqual(Payment.objects.count(), 1)

        repeated = self.start_online_payment()

        self.assertEqual(repeated.status_code, 200)
        self.assertEqual(repeated.data["order"]["id"], response.data["order"]["id"])
        self.assertEqual(self.customer.orders.count(), 1)
        self.assertEqual(Payment.objects.count(), 1)
        self.assertEqual(Product.objects.get(pk=self.product.pk).stock, 6)

    def test_invalid_signature_does_not_verify_or_mark_order_paid(self):
        response = self.start_online_payment()
        payment = Payment.objects.get()

        with patch("apps.payments.views.fetch_razorpay_payment") as fetch:
            verification = self.client.post(
                "/api/payments/razorpay/verify/",
                {
                    "razorpay_order_id": payment.gateway_order_id,
                    "razorpay_payment_id": "pay_invalid",
                    "razorpay_signature": "invalid",
                },
                format="json",
            )

        payment.refresh_from_db()
        payment.order.refresh_from_db()
        self.assertEqual(verification.status_code, 400)
        self.assertEqual(payment.status, Payment.Status.PENDING)
        self.assertEqual(payment.order.payment_status, Order.PaymentStatus.PENDING)
        fetch.assert_not_called()
        self.assertEqual(response.status_code, 201)

    def test_captured_payment_is_verified_and_duplicate_verify_is_idempotent(self):
        response = self.start_online_payment()
        payment_data = response.data["payment"]
        gateway_order_id = payment_data["gateway_order_id"]
        gateway_payment_id = "pay_test_captured"
        signature = hmac.new(
            b"test_secret",
            f"{gateway_order_id}|{gateway_payment_id}".encode(),
            hashlib.sha256,
        ).hexdigest()
        provider_result = {
            "id": gateway_payment_id,
            "order_id": gateway_order_id,
            "amount": 25100,
            "currency": "INR",
            "status": "captured",
            "method": "upi",
        }

        with patch(
            "apps.payments.views.fetch_razorpay_payment",
            return_value=provider_result,
        ) as fetch:
            verified = self.client.post(
                "/api/payments/razorpay/verify/",
                {
                    "razorpay_order_id": gateway_order_id,
                    "razorpay_payment_id": gateway_payment_id,
                    "razorpay_signature": signature,
                },
                format="json",
            )
            duplicate = self.client.post(
                "/api/payments/razorpay/verify/",
                {
                    "razorpay_order_id": gateway_order_id,
                    "razorpay_payment_id": gateway_payment_id,
                    "razorpay_signature": signature,
                },
                format="json",
            )

        payment = Payment.objects.get()
        payment.order.refresh_from_db()
        self.assertEqual(verified.status_code, 200)
        self.assertEqual(duplicate.status_code, 200)
        self.assertEqual(payment.status, Payment.Status.SUCCESS)
        self.assertEqual(payment.method, Payment.Method.UPI)
        self.assertEqual(payment.order.payment_status, Order.PaymentStatus.PAID)
        fetch.assert_called_once()

    def test_failure_and_retry_reuse_the_order_and_payment_record(self):
        response = self.start_online_payment()
        payment_id = response.data["payment"]["id"]
        order_id = response.data["order"]["id"]

        failed = self.client.post(f"/api/payments/{payment_id}/fail/")
        self.assertEqual(failed.status_code, 200)
        self.assertEqual(failed.data["status"], Payment.Status.FAILED)

        with patch(
            "apps.payments.views.create_razorpay_order",
            return_value={"id": "order_test_retry"},
        ):
            retried = self.client.post(f"/api/payments/{payment_id}/retry/")

        payment = Payment.objects.get(pk=payment_id)
        payment.order.refresh_from_db()
        self.assertEqual(retried.status_code, 200)
        self.assertEqual(payment.gateway_order_id, "order_test_retry")
        self.assertEqual(payment.status, Payment.Status.PENDING)
        self.assertEqual(payment.order.payment_status, Order.PaymentStatus.PENDING)
        self.assertEqual(self.customer.orders.count(), 1)
        self.assertEqual(Payment.objects.count(), 1)
        self.assertEqual(payment.order_id, order_id)

    def test_customer_history_is_private_and_admin_can_view_all(self):
        self.start_online_payment()
        other_order = Order.objects.create(
            user=self.other_customer,
            subtotal=Decimal("5.00"),
            total_amount=Decimal("5.00"),
            shipping_address="Other Customer Address",
        )
        Payment.objects.create(
            order=other_order,
            amount=other_order.total_amount,
            method=Payment.Method.COD,
        )

        customer_history = self.client.get("/api/payments/")
        self.assertEqual(customer_history.status_code, 200)
        self.assertEqual(customer_history.data["count"], 1)

        admin_client = APIClient()
        admin_client.force_authenticate(self.admin)
        admin_history = admin_client.get("/api/payments/")
        self.assertEqual(admin_history.status_code, 200)
        self.assertEqual(admin_history.data["count"], 2)

    def test_signed_webhook_updates_payment_once_and_rejects_bad_signatures(self):
        checkout = self.start_online_payment()
        payment = Payment.objects.get()
        payload = {
            "event": "payment.captured",
            "payload": {
                "payment": {
                    "entity": {
                        "id": "pay_webhook",
                        "order_id": payment.gateway_order_id,
                        "amount": 25100,
                        "currency": "INR",
                        "method": "card",
                    }
                }
            },
        }
        raw_body = json.dumps(payload).encode()
        signature = hmac.new(
            b"test_webhook_secret",
            raw_body,
            hashlib.sha256,
        ).hexdigest()

        invalid = self.client.generic(
            "POST",
            "/api/payments/razorpay/webhook/",
            raw_body,
            content_type="application/json",
            HTTP_X_RAZORPAY_SIGNATURE="bad",
        )
        self.assertEqual(invalid.status_code, 400)

        first = self.client.generic(
            "POST",
            "/api/payments/razorpay/webhook/",
            raw_body,
            content_type="application/json",
            HTTP_X_RAZORPAY_SIGNATURE=signature,
            HTTP_X_RAZORPAY_EVENT_ID="evt_payment_captured",
        )
        duplicate = self.client.generic(
            "POST",
            "/api/payments/razorpay/webhook/",
            raw_body,
            content_type="application/json",
            HTTP_X_RAZORPAY_SIGNATURE=signature,
            HTTP_X_RAZORPAY_EVENT_ID="evt_payment_captured",
        )

        payment.refresh_from_db()
        payment.order.refresh_from_db()
        self.assertEqual(first.status_code, 200)
        self.assertEqual(duplicate.status_code, 200)
        self.assertEqual(GatewayWebhookEvent.objects.count(), 1)
        self.assertEqual(payment.status, Payment.Status.SUCCESS)
        self.assertEqual(payment.order.payment_status, Order.PaymentStatus.PAID)
        self.assertEqual(checkout.status_code, 201)

    def test_only_admin_can_initiate_full_refund_and_webhook_completes_it(self):
        response = self.start_online_payment()
        payment = Payment.objects.get()
        payment.status = Payment.Status.SUCCESS
        payment.gateway_payment_id = "pay_refund"
        payment.method = Payment.Method.CARD
        payment.order.payment_status = Order.PaymentStatus.PAID
        payment.order.save(update_fields=["payment_status", "updated_at"])
        payment.save()

        denied = self.client.post(f"/api/payments/{payment.id}/refund/")
        self.assertEqual(denied.status_code, 403)

        admin_client = APIClient()
        admin_client.force_authenticate(self.admin)
        with patch(
            "apps.payments.views.create_razorpay_refund",
            return_value={"id": "rfnd_test", "status": "pending"},
        ):
            refund = admin_client.post(
                f"/api/payments/{payment.id}/refund/",
                {"reason": "Customer requested refund."},
                format="json",
            )
        self.assertEqual(refund.status_code, 200)
        payment.refresh_from_db()
        self.assertEqual(payment.refund_status, Payment.RefundStatus.PENDING)

        event_payload = {
            "event": "refund.processed",
            "payload": {
                "refund": {
                    "entity": {
                        "id": "rfnd_test",
                        "payment_id": "pay_refund",
                        "amount": 25100,
                    }
                }
            },
        }
        raw_body = json.dumps(event_payload).encode()
        signature = hmac.new(
            b"test_webhook_secret",
            raw_body,
            hashlib.sha256,
        ).hexdigest()
        webhook = admin_client.generic(
            "POST",
            "/api/payments/razorpay/webhook/",
            raw_body,
            content_type="application/json",
            HTTP_X_RAZORPAY_SIGNATURE=signature,
            HTTP_X_RAZORPAY_EVENT_ID="evt_refund_processed",
        )

        payment.refresh_from_db()
        payment.order.refresh_from_db()
        self.assertEqual(webhook.status_code, 200)
        self.assertEqual(payment.status, Payment.Status.REFUNDED)
        self.assertEqual(payment.order.payment_status, Order.PaymentStatus.REFUNDED)
        self.assertEqual(payment.refund_amount, payment.amount)
