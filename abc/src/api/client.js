const BASE = import.meta.env.VITE_API_URL || "/api";

// AppContext registers a function that swaps an expired access token for a new one.
let refresher = null;
export const setRefresher = (fn) => (refresher = fn);

export async function apiRequest(path, { method = "GET", body, token } = {}, retried = false) {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const headers = {};
  if (!isFormData && body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && data.code === "AUTH" && token && !retried && refresher) {
    const fresh = await refresher(token);
    if (fresh) return apiRequest(path, { method, body, token: fresh }, true);
  }
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}
