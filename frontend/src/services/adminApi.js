import { apiFetch } from "./api";

export async function getUsers({ page = 1, role } = {}) {
  const params = new URLSearchParams({ page: String(page) });
  if (role) {
    params.set("role", role);
  }
  return apiFetch(`/api/accounts/admin/users/?${params}`);
}

export async function createUser(user) {
  return apiFetch("/api/accounts/admin/users/", {
    method: "POST",
    body: user,
  });
}

export async function getUser(userId) {
  return apiFetch(`/api/accounts/admin/users/${userId}/`);
}

export async function updateUser(userId, changes) {
  return apiFetch(`/api/accounts/admin/users/${userId}/`, {
    method: "PATCH",
    body: changes,
  });
}

export async function getAuditLogs(page = 1) {
  return apiFetch(`/api/accounts/admin/audit-logs/?page=${page}`);
}

export async function getManagedUsers({
  page = 1,
  role = "",
  accountStatus = "",
  search = "",
} = {}) {
  const params = new URLSearchParams({ page: String(page) });
  if (role) params.set("role", role);
  if (accountStatus) params.set("account_status", accountStatus);
  if (search) params.set("search", search);
  return apiFetch(`/api/superadmin/users/?${params}`);
}

export async function createManagedUser(user) {
  return apiFetch("/api/superadmin/users/", {
    method: "POST",
    body: user,
  });
}

export async function getManagedUser(userId) {
  return apiFetch(`/api/superadmin/users/${userId}/`);
}

export async function updateManagedUser(userId, changes) {
  return apiFetch(`/api/superadmin/users/${userId}/`, {
    method: "PATCH",
    body: changes,
  });
}

export async function updateManagedUserStatus(userId, accountStatus) {
  return apiFetch(`/api/superadmin/users/${userId}/status/`, {
    method: "PATCH",
    body: { account_status: accountStatus },
  });
}

export async function deleteManagedUser(userId) {
  return apiFetch(`/api/superadmin/users/${userId}/`, {
    method: "DELETE",
  });
}

export async function resetManagedUserPassword(userId, passwords) {
  return apiFetch(`/api/superadmin/users/${userId}/password/`, {
    method: "POST",
    body: passwords,
  });
}
