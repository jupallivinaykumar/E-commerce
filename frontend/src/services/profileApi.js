import { apiFetch } from "./api";

export async function getCurrentProfile() {
  return apiFetch("/api/accounts/me/");
}

export async function updateCurrentProfile(profile) {
  return apiFetch("/api/accounts/me/", {
    method: "PATCH",
    body: profile,
  });
}
