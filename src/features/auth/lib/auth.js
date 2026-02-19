// src/features/auth/lib/auth.js
import { notifyAuthChanged } from "@/features/music/lib/session";

const API_BASE = import.meta.env.VITE_API_BASE_URL; // e.g. http://localhost/backend

const STORAGE_KEY = "auth.v1"; // { user:{id,name,email,...}, token:string }

function getStore() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}
function setStore(v) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v));
  } catch {}
}
export function clearAuth() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

export function getAuth() {
  const s = getStore();
  return s && s.token && s.user ? s : null;
}
export function isLoggedIn() {
  return !!getAuth();
}
export function authHeader() {
  const a = getAuth();
  return a?.token ? { Authorization: `Bearer ${a.token}` } : {};
}

async function api(
  q,
  { method = "GET", headers = {}, body, timeout = 15000 } = {}
) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", q);

  const opts = {
    method,
    signal: controller.signal,
    headers: {
      Accept: "application/json",
      ...headers,
    },
  };

  if (body && !(body instanceof FormData)) {
    opts.headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(body);
  } else if (body instanceof FormData) {
    opts.body = body;
  }

  try {
    const res = await fetch(url.toString(), opts);

    const text = await res.text(); // 🔥 ALWAYS read text first
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      throw new Error("Server response corrupted");
    }

    if (!res.ok || data?.success === false) {
      throw new Error(data?.message || `Request failed (${res.status})`);
    }

    return data;
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("Network timeout. Please try again.");
    }
    throw new Error(err.message || "Network error. Check your connection.");
  } finally {
    clearTimeout(id);
  }
}

/* --------- Public calls --------- */
export async function register({
  name,
  email,
  password,
  phone = null,
  gender,
  remember = true,
}) {
  const data = await api("auth.register", {
    method: "POST",
    body: { name, email, password, phone, gender, remember },
  });

  const { user, token } = data;
  setStore({ user, token });
  notifyAuthChanged();
  return user;
}

export async function login({ email, password, remember = true }) {
  const data = await api("auth.login", {
    method: "POST",
    body: { email, password, remember },
  });
  const { user, token } = data;

  setStore({ user, token });
  notifyAuthChanged(); // 🔔 VERY IMPORTANT

  return user;
}

export async function me() {
  const data = await api("auth.me", {
    method: "GET",
    headers: { ...authHeader() },
  });
  return data.user;
}

export async function logout() {
  try {
    await api("auth.logout", { method: "POST", headers: { ...authHeader() } });
  } catch (_) {}

  clearAuth();
  notifyAuthChanged(); // 🔔 VERY IMPORTANT
}

/* --------- Legacy helpers compatibility --------- */
export async function signIn({ email, name }) {
  // optional: for older code using signIn(...)
  return login({ email, password: "__LEGACY__", remember: true }); // not used; prefer login()
}

export async function checkAvailability({ email, phone }) {
  return api("auth.check", {
    method: "POST",
    body: { email, phone },
    timeout: 8000,
  });
}

export function setAuthFromExternal(data) {
  const { user, token } = data;
  localStorage.setItem("auth.v1", JSON.stringify({ user, token }));
  notifyAuthChanged();
}

