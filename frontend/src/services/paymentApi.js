import { apiFetch } from "./api";

export async function getPayments(page = 1) {
  return apiFetch(`/api/payments/?page=${page}`);
}

export async function getPayment(paymentId) {
  return apiFetch(`/api/payments/${encodeURIComponent(paymentId)}/`);
}

export async function createRazorpayOrder({
  shippingAddress,
  idempotencyKey,
}) {
  return apiFetch("/api/payments/razorpay/orders/", {
    method: "POST",
    body: {
      shipping_address: shippingAddress,
      idempotency_key: idempotencyKey,
    },
  });
}

export async function verifyRazorpayPayment(response) {
  return apiFetch("/api/payments/razorpay/verify/", {
    method: "POST",
    body: {
      razorpay_order_id: response.razorpay_order_id,
      razorpay_payment_id: response.razorpay_payment_id,
      razorpay_signature: response.razorpay_signature,
    },
  });
}

export async function markPaymentFailed(paymentId) {
  return apiFetch(`/api/payments/${encodeURIComponent(paymentId)}/fail/`, {
    method: "POST",
    body: {},
  });
}

export async function retryPayment(paymentId) {
  return apiFetch(`/api/payments/${encodeURIComponent(paymentId)}/retry/`, {
    method: "POST",
    body: {},
  });
}

export async function refundPayment(paymentId, reason = "") {
  return apiFetch(`/api/payments/${encodeURIComponent(paymentId)}/refund/`, {
    method: "POST",
    body: { reason },
  });
}

export function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existingScript) {
      existingScript.addEventListener("load", resolve, { once: true });
      existingScript.addEventListener(
        "error",
        () => reject(new Error("Unable to load Razorpay Checkout.")),
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      reject(new Error("Unable to load Razorpay Checkout."));
    };
    document.body.appendChild(script);
  });
}
