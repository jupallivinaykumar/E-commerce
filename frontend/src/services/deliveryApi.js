import { apiFetch } from "./api";

export async function getDeliveryAssignments() {
  return apiFetch("/api/delivery/assignments/");
}

export async function getDeliveryAssignment(assignmentId) {
  return apiFetch(`/api/delivery/assignments/${assignmentId}/`);
}

export async function updateDeliveryStatus(assignmentId, status) {
  return apiFetch(`/api/delivery/assignments/${assignmentId}/`, {
    method: "PATCH",
    body: { status },
  });
}

export async function getDeliveryProfile() {
  return apiFetch("/api/delivery/profile/");
}

export async function updateDeliveryProfile(profile) {
  return apiFetch("/api/delivery/profile/", {
    method: "PATCH",
    body: profile,
  });
}
