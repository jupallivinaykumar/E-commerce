import { apiFetch, saveAuthTokens } from "./api";

const ROLE_HOME = {
  CUSTOMER: "/account/profile",
  ADMIN: "/admin/dashboard",
  SUPER_ADMIN: "/superadmin/dashboard",
  SELLER: "/seller/dashboard",
  DELIVERY: "/delivery/dashboard",
  SUPPORT: "/support/dashboard",
};

export async function loginUser(email, password, expectedRole) {
  const result = await apiFetch("/api/accounts/token/", {
    method: "POST",
    auth: false,
    body: { email: email.trim(), password },
  });

  if (!result.user || !ROLE_HOME[result.user.role]) {
    throw new Error("The login response did not contain a valid user role.");
  }

  if (expectedRole && result.user.role !== expectedRole) {
    throw new Error(`This account cannot sign in as ${expectedRole.toLowerCase()}.`);
  }

  saveAuthTokens(result);
  return result.user;
}

export function getRoleHome(role) {
  return ROLE_HOME[role] || "/login";
}
