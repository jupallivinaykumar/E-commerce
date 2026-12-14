import { apiFetch } from "./api";

export async function getSupportCustomers(search = "", page = 1) {
  const params = new URLSearchParams({ page: String(page) });
  if (search) params.set("search", search);
  return apiFetch(`/api/support/customers/?${params}`);
}

export async function getSupportTickets(page = 1) {
  return apiFetch(`/api/support/tickets/?page=${page}`);
}

export async function createSupportTicket(ticket) {
  return apiFetch("/api/support/tickets/", {
    method: "POST",
    body: ticket,
  });
}

export async function getSupportTicket(ticketId) {
  return apiFetch(`/api/support/tickets/${ticketId}/`);
}

export async function updateSupportTicket(ticketId, changes) {
  return apiFetch(`/api/support/tickets/${ticketId}/`, {
    method: "PATCH",
    body: changes,
  });
}

export async function getTicketMessages(ticketId) {
  return apiFetch(`/api/support/tickets/${ticketId}/messages/`);
}

export async function sendTicketMessage(ticketId, message) {
  return apiFetch(`/api/support/tickets/${ticketId}/messages/`, {
    method: "POST",
    body: { message },
  });
}
