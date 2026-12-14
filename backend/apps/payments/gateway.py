import base64
import hashlib
import hmac
import json
from decimal import Decimal
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

from django.conf import settings
from rest_framework.exceptions import APIException


class GatewayUnavailable(APIException):
    status_code = 503
    default_detail = "Razorpay is not configured on the server."
    default_code = "payment_gateway_unavailable"


class GatewayRequestError(APIException):
    status_code = 502
    default_detail = "Razorpay could not process the request. Please retry."
    default_code = "payment_gateway_error"


def _credentials(webhook=False):
    key_id = settings.RAZORPAY_KEY_ID
    secret = (
        settings.RAZORPAY_WEBHOOK_SECRET
        if webhook
        else settings.RAZORPAY_KEY_SECRET
    )
    if not key_id or not secret:
        raise GatewayUnavailable()
    return key_id, secret


def _request(method, endpoint, payload=None):
    key_id, key_secret = _credentials()
    credentials = base64.b64encode(
        f"{key_id}:{key_secret}".encode("utf-8")
    ).decode("ascii")
    body = None if payload is None else json.dumps(payload).encode("utf-8")
    request = Request(
        f"https://api.razorpay.com/v1/{endpoint.lstrip('/')}",
        data=body,
        method=method,
        headers={
            "Authorization": f"Basic {credentials}",
            "Accept": "application/json",
            "Content-Type": "application/json",
        },
    )

    try:
        with urlopen(request, timeout=15) as response:
            response_body = response.read()
    except (HTTPError, URLError, TimeoutError, OSError) as exc:
        raise GatewayRequestError() from exc

    try:
        result = json.loads(response_body.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise GatewayRequestError() from exc
    if not isinstance(result, dict):
        raise GatewayRequestError()
    return result


def amount_to_paise(amount):
    value = Decimal(amount) * 100
    if value != value.to_integral_value():
        raise ValueError("Payment amount must have no more than two decimals.")
    return int(value)


def create_razorpay_order(payment):
    result = _request(
        "POST",
        "orders",
        {
            "amount": amount_to_paise(payment.amount),
            "currency": payment.currency,
            "receipt": payment.order.order_number,
            "notes": {
                "payment_id": str(payment.pk),
                "order_number": payment.order.order_number,
            },
        },
    )
    if (
        not result.get("id")
        or result.get("amount") != amount_to_paise(payment.amount)
        or result.get("currency") != payment.currency
    ):
        raise GatewayRequestError()
    return result


def fetch_razorpay_payment(payment_id):
    return _request("GET", f"payments/{quote(payment_id, safe='')}")


def create_razorpay_refund(payment, reason=""):
    payload = {"amount": amount_to_paise(payment.amount)}
    if reason:
        payload["notes"] = {"reason": reason[:200]}
    return _request(
        "POST",
        f"payments/{quote(payment.gateway_payment_id, safe='')}/refund",
        payload,
    )


def verify_checkout_signature(order_id, payment_id, signature):
    _, secret = _credentials()
    expected = hmac.new(
        secret.encode("utf-8"),
        f"{order_id}|{payment_id}".encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)


def verify_webhook_signature(raw_body, signature):
    secret = settings.RAZORPAY_WEBHOOK_SECRET
    if not secret or not signature:
        return False
    expected = hmac.new(
        secret.encode("utf-8"),
        raw_body,
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)
