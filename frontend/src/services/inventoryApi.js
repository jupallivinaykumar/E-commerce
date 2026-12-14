import { apiFetch } from "./api";

export async function getInventory(page = 1) {
  return apiFetch(`/api/inventory/?page=${page}`);
}

export async function getStockMovements(page = 1) {
  return apiFetch(`/api/inventory/movements/?page=${page}`);
}

export async function adjustStock(change) {
  return apiFetch("/api/inventory/adjust/", {
    method: "POST",
    body: change,
  });
}
