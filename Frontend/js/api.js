export function getToken() {
  return localStorage.getItem("pos_token");
}

export function setToken(token) {
  localStorage.setItem("pos_token", token);
}

export function clearToken() {
  localStorage.removeItem("pos_token");
}

export async function api(path, options = {}) {
  const token = getToken();

  const isForm =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers = {
    ...(isForm ? {} : { "Content-Type": "application/json" }),
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const apiPath = path.startsWith("/") ? path : `/${path}`;

  const isFullUrl = /^https?:\/\//i.test(apiPath);

  let finalPath = apiPath;
  if (!isFullUrl) {
    if (!apiPath.startsWith("/api")) finalPath = "/api" + apiPath;
  }

  const base =
    window.POS_API_BASE ||
    localStorage.getItem("POS_API_BASE") ||
    "http://localhost:5000";

  const url = isFullUrl ? apiPath : `${base}${finalPath}`;

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const isJson = res.headers.get("content-type")?.includes("application/json");

  if (!res.ok) {
    let msg = "";

    try {
      msg = isJson ? (await res.json()).message : await res.text();
    } catch (_) {
      msg = "";
    }

    const looksLikeHtml =
      typeof msg === "string" && /<!doctype|<html|<head|<body/i.test(msg);

    const tooLong = typeof msg === "string" && msg.length > 180;

    if (looksLikeHtml || tooLong) {
      console.error("API error (raw):", msg);
      msg = "API tidak terhubung. Pastikan backend berjalan dan URL API benar.";
    }

    throw new Error(msg || `HTTP ${res.status}`);
  }

  return isJson ? res.json() : res.text();
}
