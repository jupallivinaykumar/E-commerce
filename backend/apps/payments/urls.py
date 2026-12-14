from django.urls import path

from .views import (
    PaymentDetailView,
    PaymentFailureView,
    PaymentListView,
    PaymentRefundView,
    PaymentRetryView,
    RazorpayOrderCreateView,
    RazorpayVerificationView,
    RazorpayWebhookView,
)

urlpatterns = [
    path("", PaymentListView.as_view(), name="payment-list"),
    path("razorpay/orders/", RazorpayOrderCreateView.as_view(), name="razorpay-order-create"),
    path("razorpay/verify/", RazorpayVerificationView.as_view(), name="razorpay-payment-verify"),
    path("razorpay/webhook/", RazorpayWebhookView.as_view(), name="razorpay-webhook"),
    path("<int:pk>/", PaymentDetailView.as_view(), name="payment-detail"),
    path("<int:pk>/retry/", PaymentRetryView.as_view(), name="payment-retry"),
    path("<int:pk>/fail/", PaymentFailureView.as_view(), name="payment-fail"),
    path("<int:pk>/refund/", PaymentRefundView.as_view(), name="payment-refund"),
]
