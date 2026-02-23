import { getToken, clearToken } from "./api.js";

let currentUser = null;

export async function requireAuth() {
  const token = getToken();
  if (!token) {
    window.location.href = "/auth.html";
    throw new Error("Unauthorized");
  }

  try {
    if (!currentUser) {
      const { api } = await import("./api.js");
      currentUser = await api("auth/me");
    }
    return currentUser;
  } catch (e) {
    clearToken();
    window.location.href = "/auth.html";
    throw new Error("Unauthorized");
  }
}

export async function getUser() {
  if (!currentUser) {
    await requireAuth();
  }
  return currentUser;
}

export async function getUserRole() {
  const user = await getUser();
  return user?.role || "staff";
}

export async function requireAdmin() {
  const role = await getUserRole();
  if (role !== "admin") {
    alert("Akses khusus admin");
    window.location.href = "/cashier.html";
    throw new Error("Forbidden");
  }
}

export async function signOut() {
  clearToken();
  currentUser = null;
}

