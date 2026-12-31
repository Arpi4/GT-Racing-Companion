const TOKEN_KEY = "gt-auth-token";
const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

export function getToken() {
  return window.localStorage.getItem(TOKEN_KEY) || "";
}

export function setToken(token) {
  if (!token) {
    window.localStorage.removeItem(TOKEN_KEY);
    return;
  }
  window.localStorage.setItem(TOKEN_KEY, token);
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || "Ismeretlen hiba történt.");
  }
  return payload;
}

export async function login(credentials) {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials)
  });
}

export async function register(payload) {
  return request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function fetchMe() {
  return request("/api/auth/me");
}

export async function fetchEntity(entity) {
  if (entity === "users") {
    return request("/api/users/manage");
  }
  return request(`/api/${entity}`);
}

export async function createEntity(entity, record) {
  return request(`/api/${entity}`, {
    method: "POST",
    body: JSON.stringify(record)
  });
}

export async function updateEntity(entity, id, record) {
  return request(`/api/${entity}/${id}`, {
    method: "PUT",
    body: JSON.stringify(record)
  });
}

export async function deleteEntity(entity, id) {
  return request(`/api/${entity}/${id}`, {
    method: "DELETE"
  });
}

export async function createUser(record) {
  return request("/api/users/manage", {
    method: "POST",
    body: JSON.stringify(record)
  });
}

export async function updateUser(id, record) {
  return request(`/api/users/manage/${id}`, {
    method: "PUT",
    body: JSON.stringify(record)
  });
}

export async function deleteUser(id) {
  return request(`/api/users/manage/${id}`, {
    method: "DELETE"
  });
}
