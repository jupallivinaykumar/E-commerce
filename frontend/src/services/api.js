const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

let refreshRequest = null;

export function apiUrl(path) {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function mediaUrl(path) {
  if (!path) {
    return "";
  }

  return /^https?:\/\//i.test(path) ? path : apiUrl(path);
}

function notifyAuthenticationChanged() {
  window.dispatchEvent(new Event("auth-changed"));
}

export function saveAuthTokens(tokens) {
  if (!tokens.access || !tokens.refresh) {
    throw new Error("The login response did not include both tokens.");
  }

  localStorage.setItem("access", tokens.access);
  localStorage.setItem("refresh", tokens.refresh);
  notifyAuthenticationChanged();
}

export function clearAuthTokens() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
  notifyAuthenticationChanged();
}

async function refreshAccessToken() {
  const refresh = localStorage.getItem("refresh");

  if (!refresh) {
    clearAuthTokens();
    return null;
  }

  if (!refreshRequest) {
    refreshRequest = (async () => {
      try {
        const response = await fetch(apiUrl("/api/accounts/token/refresh/"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh }),
        });
        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data.access) {
          clearAuthTokens();
          return null;
        }

        localStorage.setItem("access", data.access);
        notifyAuthenticationChanged();
        return data.access;
      } catch (error) {
        clearAuthTokens();
        throw error;
      } finally {
        refreshRequest = null;
      }
    })();
  }

  return refreshRequest;
}

async function readResponse(response) {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

export async function apiFetch(path, options = {}) {
  const {
    auth = true,
    retryAuth = true,
    headers: suppliedHeaders,
    body: suppliedBody,
    ...fetchOptions
  } = options;
  const url = apiUrl(path);

  async function send(accessToken) {
    const headers = new Headers(suppliedHeaders || {});
    let body = suppliedBody;

    if (
      body != null &&
      typeof body === "object" &&
      !(body instanceof FormData)
    ) {
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      body = JSON.stringify(body);
    }

    if (auth && accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    return fetch(url, { ...fetchOptions, headers, body });
  }

  let accessToken = auth ? localStorage.getItem("access") : null;
  let response = await send(accessToken);

  if (response.status === 401 && auth && retryAuth && accessToken) {
    accessToken = await refreshAccessToken();
    if (accessToken) {
      response = await send(accessToken);
    } else {
      throw new Error("Your session expired. Please sign in again.");
    }
  }

  const data = await readResponse(response);

  if (!response.ok) {
    const message = data && typeof data === "object"
      ? data.detail ||
        data.error ||
        data.message ||
        Object.values(data).flat().join(" ")
      : data;
    throw new Error(message || `Request failed with status ${response.status}.`);
  }

  return data;
}
