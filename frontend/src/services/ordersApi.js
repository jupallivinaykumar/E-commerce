import { apiFetch } from "./api";

export async function getOrders(page = 1) {
  return apiFetch(`/api/orders/?page=${page}`);
}

export async function getOrder(orderId) {
  return apiFetch(`/api/orders/${encodeURIComponent(orderId)}/`);
}

export async function createOrder({ shippingAddress, paymentMethod }) {
  return apiFetch("/api/orders/", {
    method: "POST",
    body: {
      shipping_address: shippingAddress,
      payment_method: paymentMethod,
    },
  });
}

export async function cancelOrder(orderId) {
  return apiFetch(`/api/orders/${encodeURIComponent(orderId)}/`, {
    method: "POST",
    body: { action: "cancel" },
  });
}

export async function updateOrderStatus(orderId, status) {
  return apiFetch(`/api/orders/${encodeURIComponent(orderId)}/`, {
    method: "PATCH",
    body: { status },
  });
}
