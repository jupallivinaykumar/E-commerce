import { apiFetch } from "./api";

export async function getCategories({ authenticated = false } = {}) {
  const data = await apiFetch("/api/categories/", { auth: authenticated });
  return Array.isArray(data) ? data : data.results || [];
}

export async function createCategory(category) {
  return apiFetch("/api/categories/", {
    method: "POST",
    body: category,
  });
}

export async function updateCategory(categoryId, changes) {
  return apiFetch(`/api/categories/${categoryId}/`, {
    method: "PATCH",
    body: changes,
  });
}

export async function deleteCategory(categoryId) {
  return apiFetch(`/api/categories/${categoryId}/`, {
    method: "DELETE",
  });
}
