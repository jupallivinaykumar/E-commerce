import { apiFetch } from "./api";

export async function getSellerProfile() {
  return apiFetch("/api/sellers/profile/");
}

export async function updateSellerProfile(profile) {
  return apiFetch("/api/sellers/profile/", {
    method: "PATCH",
    body: profile,
  });
}

export async function submitSellerApplication(application) {
  return apiFetch("/api/sellers/applications/", {
    method: "POST",
    body: application,
  });
}

export async function getSellerApplications(page = 1) {
  return apiFetch(`/api/sellers/?page=${page}`);
}

export async function updateSellerApplication(profileId, status) {
  return apiFetch(`/api/sellers/${profileId}/`, {
    method: "PATCH",
    body: { status },
  });
}
