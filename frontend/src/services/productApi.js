import { apiFetch } from "./api";

export async function getProducts({
  authenticated = false,
  search = "",
  approvalStatus = "",
  page = 1,
} = {}) {
  const params = new URLSearchParams();
  params.set("page", String(page));
  if (search) params.set("search", search);
  if (approvalStatus) params.set("approval_status", approvalStatus);
  const query = params.toString();
  return apiFetch(`/api/products/${query ? `?${query}` : ""}`, {
    auth: authenticated,
  });
}

export async function getProduct(productId, { authenticated = false } = {}) {
  return apiFetch(
    `/api/products/${encodeURIComponent(productId)}/`,
    { auth: authenticated }
  );
}

export async function createProduct(product) {
  return apiFetch("/api/products/", {
    method: "POST",
    body: product,
  });
}

export async function updateProduct(productId, product) {
  return apiFetch(`/api/products/${encodeURIComponent(productId)}/`, {
    method: "PATCH",
    body: product,
  });
}

export async function deleteProduct(productId) {
  return apiFetch(`/api/products/${encodeURIComponent(productId)}/`, {
    method: "DELETE",
  });
}

export async function approveProduct(productId) {
  return apiFetch(`/api/products/${encodeURIComponent(productId)}/approve/`, {
    method: "POST",
    body: {},
  });
}

export async function rejectProduct(productId, rejectionReason) {
  return apiFetch(`/api/products/${encodeURIComponent(productId)}/reject/`, {
    method: "POST",
    body: { rejection_reason: rejectionReason },
  });
}

export async function setProductAvailability(productId, isActive) {
  return apiFetch(
    `/api/products/${encodeURIComponent(productId)}/availability/`,
    {
      method: "PATCH",
      body: { is_active: isActive },
    }
  );
}