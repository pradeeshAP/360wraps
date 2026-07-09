// Shared API client for the admin dashboard. Loaded before every other
// admin/js/*.js file so `window.API` is available to them.
//
// Auth model: the access token lives only in memory (never localStorage) and
// is short-lived (15 min). The refresh token lives in an httpOnly cookie the
// browser manages automatically — this script never reads or writes it
// directly. Every request lazily mints an access token from that cookie via
// /auth/refresh if it doesn't have one yet, and silently retries once on a
// 401 in case the access token expired mid-session.
(function () {
  const API_BASE = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? "http://localhost:5001/api"
    : "/api";

  const ADMIN_NAME_KEY = "adminName";
  const ADMIN_ROLE_KEY = "adminRole";

  let accessToken = null;
  let refreshPromise = null;

  function clearSession() {
    accessToken = null;
    localStorage.removeItem(ADMIN_NAME_KEY);
    localStorage.removeItem(ADMIN_ROLE_KEY);
  }

  function redirectToLogin() {
    const page = window.location.pathname.split("/").pop();
    if (page !== "login.html") {
      window.location.href = "login.html";
    }
  }

  async function doRefresh() {
    const response = await fetch(`${API_BASE}/auth/refresh`, { method: "POST", credentials: "include" });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      accessToken = null;
      throw new Error((data && data.message) || "Session expired.");
    }
    accessToken = data.data.accessToken;
    return accessToken;
  }

  /** Resolves the current access token, minting one from the refresh cookie if needed. Concurrent callers share one in-flight refresh. */
  function ensureAccessToken() {
    if (accessToken) return Promise.resolve(accessToken);
    if (!refreshPromise) {
      refreshPromise = doRefresh().finally(() => {
        refreshPromise = null;
      });
    }
    return refreshPromise;
  }

  /** Used by the page guard in auth.js — true if a session could be established. */
  async function ensureSession() {
    try {
      await ensureAccessToken();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * @param {string} path - e.g. "/services" or "/services/abc-123"
   * @param {object} options
   * @param {"GET"|"POST"|"PATCH"|"PUT"|"DELETE"} [options.method]
   * @param {object} [options.body] - JSON body (ignored for FormData uploads, use `form` instead)
   * @param {FormData} [options.form] - multipart body, e.g. for image uploads
   * @param {boolean} [options.auth=true] - attach the admin's access token
   */
  async function request(path, options = {}) {
    const { method = "GET", body, form, auth = true, _retried = false } = options;

    if (auth) {
      try {
        await ensureAccessToken();
      } catch {
        // No valid session at all — let the request fall through and 401,
        // which triggers the same redirect-to-login path below.
      }
    }

    const headers = {};
    if (!form) headers["Content-Type"] = "application/json";
    if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;

    let response;
    try {
      response = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        credentials: "include",
        body: form || (body !== undefined ? JSON.stringify(body) : undefined),
      });
    } catch (networkErr) {
      throw new Error("Could not reach the server. Is the backend running?");
    }

    let data = null;
    try {
      data = await response.json();
    } catch (parseErr) {
      // No JSON body (e.g. a 204) — leave data as null.
    }

    if (response.status === 401 && auth && !_retried) {
      accessToken = null;
      try {
        await ensureAccessToken();
        return request(path, { ...options, _retried: true });
      } catch {
        clearSession();
        redirectToLogin();
        throw new Error("Your session has expired. Please log in again.");
      }
    }

    if (!response.ok) {
      throw new Error((data && data.message) || `Request failed with status ${response.status}`);
    }

    return data;
  }

  async function login(email, password) {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error((data && data.message) || "Invalid email or password");
    }
    accessToken = data.data.accessToken;
    if (data.data.admin?.name) localStorage.setItem(ADMIN_NAME_KEY, data.data.admin.name);
    if (data.data.admin?.role) localStorage.setItem(ADMIN_ROLE_KEY, data.data.admin.role);
    return data.data.admin;
  }

  async function logout() {
    try {
      await request("/auth/logout", { method: "POST" });
    } catch {
      // Already logged out / network error — clear local state regardless.
    }
    clearSession();
  }

  /**
   * Uploads a single File via /uploads/image and returns the Cloudinary
   * URL. If `previousUrl` is given (replacing an existing image on the
   * same field), the server deletes that old Cloudinary asset once the
   * new one is safely stored — that's the whole "replace" flow, no
   * separate delete call needed from the caller.
   */
  async function uploadImage(file, folder, previousUrl) {
    const form = new FormData();
    form.append("image", file);
    if (previousUrl) form.append("previousUrl", previousUrl);
    const query = folder ? `?folder=${encodeURIComponent(folder)}` : "";
    const res = await request(`/uploads/image${query}`, { method: "POST", form });
    return res.data.url;
  }

  /** Explicitly deletes a Cloudinary asset by its stored URL (e.g. when an admin clears an image field without replacing it). */
  async function deleteImage(url) {
    if (!url) return;
    await request("/uploads/image", { method: "DELETE", body: { url } });
  }

  /**
   * Downloads a non-JSON response (e.g. a CSV export) and saves it via a
   * synthetic link click. Can't reuse `request()` since that always parses
   * JSON and a plain `<a href>` wouldn't carry the Bearer access token.
   */
  async function download(path, filename) {
    await ensureAccessToken().catch(() => {});
    const res = await fetch(`${API_BASE}${path}`, {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      credentials: "include",
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error((data && data.message) || `Download failed with status ${res.status}`);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename || "export.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function slugify(value) {
    return String(value ?? "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function getAdminRole() {
    return localStorage.getItem(ADMIN_ROLE_KEY);
  }

  window.API = { request, login, logout, uploadImage, deleteImage, download, ensureSession, clearSession, escapeHtml, slugify, getAdminRole, BASE: API_BASE };
})();
