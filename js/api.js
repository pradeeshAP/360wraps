/**
 * Public-site API client. Every public page fetches its content through
 * this module instead of hardcoding it — admin edits show up here on the
 * next page load.
 *
 * Contract: `list()`/`one()` (and every named SiteAPI method built on them)
 * always resolve to `{ data, error }` — never throw, never reject. `error`
 * is `null` on success (including a legitimately empty list) and a message
 * string on failure, so callers can tell "nothing here yet" apart from
 * "couldn't reach the backend" and render an empty-state vs. an
 * error+retry state accordingly.
 *
 * GET requests are retried (network errors / 5xx only, exponential
 * backoff, never for 4xx) and briefly cached + de-duplicated in memory so
 * multiple sections requesting the same resource in one page load share a
 * single network call. The cache is a plain in-memory Map with no
 * persistence — it's gone on every reload, so "admin change reflected
 * after refresh" is unaffected. Mutations (submitLead) are never retried
 * or cached, since retrying a write risks double-submitting.
 */
(function () {
  "use strict";

  const API_BASE =
    window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
      ? "http://localhost:5001/api"
      : "/api";

  const CACHE_TTL_MS = 30000;
  const RETRY_DELAYS_MS = [400, 900];
  const cache = new Map(); // path -> { expires, promise }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function fetchOnce(path, options) {
    const { method = "GET", body, timeout = 8000 } = options;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    try {
      const res = await fetch(`${API_BASE}${path}`, {
        method,
        headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const err = new Error((data && data.message) || `Request failed (${res.status})`);
        err.status = res.status;
        throw err;
      }
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  /** GET requests get retried on network errors / 5xx with backoff; a 4xx means retrying won't help, so it's never retried; non-GET requests are never retried (avoids double-submitting a write). */
  async function requestWithRetry(path, options) {
    const isGet = (options.method || "GET") === "GET";
    let lastErr;
    const attempts = isGet ? RETRY_DELAYS_MS.length + 1 : 1;

    for (let attempt = 0; attempt < attempts; attempt++) {
      try {
        return await fetchOnce(path, options);
      } catch (err) {
        lastErr = err;
        const isClientError = err.status >= 400 && err.status < 500;
        if (isClientError || attempt === attempts - 1) throw err;
        await sleep(RETRY_DELAYS_MS[attempt]);
      }
    }
    throw lastErr;
  }

  /** Raw request — throws on failure (after retries). GET responses are deduped+cached briefly; everything else bypasses the cache. */
  function request(path, options = {}) {
    if ((options.method || "GET") !== "GET") return requestWithRetry(path, options);

    const now = Date.now();
    const cached = cache.get(path);
    if (cached && cached.expires > now) return cached.promise;

    const promise = requestWithRetry(path, options).catch((err) => {
      cache.delete(path); // never cache a failure — the next caller should get a fresh attempt
      throw err;
    });
    cache.set(path, { expires: now + CACHE_TTL_MS, promise });
    return promise;
  }

  /** GET a list endpoint. Always resolves to { data: [...], error }. */
  async function list(path, query = "") {
    try {
      const res = await request(`${path}${query}`);
      return { data: (res && res.data) || [], error: null };
    } catch (err) {
      console.warn(`[SiteAPI] list ${path} failed:`, err.message);
      return { data: [], error: err.message };
    }
  }

  /** GET a singleton/detail endpoint. Always resolves to { data, error }. */
  async function one(path) {
    try {
      const res = await request(path);
      return { data: (res && res.data) || null, error: null };
    } catch (err) {
      console.warn(`[SiteAPI] get ${path} failed:`, err.message);
      return { data: null, error: err.message };
    }
  }

  /** Like list(), but also surfaces total/page/pages for paginated/infinite-scroll consumers (currently just the gallery). */
  async function pagedList(path, query) {
    try {
      const res = await request(`${path}${query}`);
      return {
        data: (res && res.data) || [],
        total: (res && res.total) || 0,
        page: (res && res.page) || 1,
        pages: (res && res.pages) || 1,
        error: null,
      };
    } catch (err) {
      console.warn(`[SiteAPI] list ${path} failed:`, err.message);
      return { data: [], total: 0, page: 1, pages: 1, error: err.message };
    }
  }

  const PUBLISHED = "status=PUBLISHED";
  const ORDER = "sortBy=order&sortOrder=asc";

  /** True for Cloudinary-hosted URLs — local /images/** paths return false and get no srcset. */
  function isCloudinaryUrl(url) {
    return typeof url === "string" && url.includes("res.cloudinary.com");
  }

  /** Builds a `srcset` value of resized, auto-format/quality Cloudinary variants. Returns "" for non-Cloudinary URLs (nothing to size). */
  function buildSrcset(url, widths = [400, 800, 1200, 1600]) {
    if (!isCloudinaryUrl(url)) return "";
    return widths.map((w) => `${buildVariant(url, w)} ${w}w`).join(", ");
  }

  /** Stored URLs already carry an f_auto,q_auto/ segment — replace it in place rather than chaining a second transformation segment on top. */
  function buildVariant(url, width) {
    if (!isCloudinaryUrl(url)) return url;
    if (url.includes("/upload/f_auto,q_auto/")) {
      return url.replace("/upload/f_auto,q_auto/", `/upload/f_auto,q_auto,w_${width},c_limit/`);
    }
    return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width},c_limit/`);
  }

  window.SiteAPI = {
    heroSlides: () => list("/hero-slides", `?${PUBLISHED}&${ORDER}&limit=20`),
    pageHero: (page) => one(`/page-heroes/${page}`),
    founder: async () => {
      const res = await list("/founders", `?${PUBLISHED}&${ORDER}&limit=1`);
      return { data: res.data[0] || null, error: res.error };
    },
    aboutContent: () => one("/about-content"),
    siteStatistics: () => one("/site-statistics"),
    contactInfo: () => one("/contact-info"),
    websiteSettings: () => one("/website-settings"),
    socialMedia: () => list("/social-media", `?${PUBLISHED}&${ORDER}&limit=20`),
    serviceCategories: () => list("/service-categories", `?${PUBLISHED}&${ORDER}&limit=50`),
    services: (extra = "") => list("/services", `?${PUBLISHED}&${ORDER}&limit=50${extra}`),
    packages: () => list("/packages", `?${PUBLISHED}&limit=20`),
    testimonials: () => list("/testimonials", `?${PUBLISHED}&${ORDER}&limit=20`),
    teamMembers: () => list("/team-members", `?${PUBLISHED}&${ORDER}&limit=20`),
    faqs: () => list("/faqs", `?${PUBLISHED}&${ORDER}&limit=50`),
    blogs: (extra = "") => list("/blogs", `?${PUBLISHED}&sortBy=publishedAt&sortOrder=desc&limit=10${extra}`),
    offers: () => list("/offers", `?${PUBLISHED}&${ORDER}&limit=20`),
    bikeBrands: () => list("/bike-brands", `?${PUBLISHED}&${ORDER}&limit=50`),
    carBrands: () => list("/car-brands", `?${PUBLISHED}&${ORDER}&limit=50`),
    galleryCategories: () => list("/gallery-categories", `?${PUBLISHED}&${ORDER}&limit=50`),
    /**
     * Server-driven, combinable gallery filtering. `params` may include any
     * of: type, categoryId, bikeBrandId, bikeModelId, carBrandId,
     * carModelId, isFeatured, page, limit — every combination is a single
     * request, never client-side filtering. Resolves to
     * { data, total, page, pages, error }.
     */
    galleryImages: (params = {}) => {
      const qs = new URLSearchParams();
      qs.set("status", "PUBLISHED");
      qs.set("sortBy", "order");
      qs.set("sortOrder", "asc");
      qs.set("limit", params.limit || 24);
      qs.set("page", params.page || 1);
      ["type", "categoryId", "bikeBrandId", "bikeModelId", "carBrandId", "carModelId"].forEach((key) => {
        if (params[key]) qs.set(key, params[key]);
      });
      if (params.isFeatured) qs.set("isFeatured", "true");
      return pagedList("/gallery-images", `?${qs.toString()}`);
    },
    founderFeatures: () => list("/founder-features", `?${PUBLISHED}&${ORDER}&limit=20`),
    aboutValues: () => list("/about-values", `?${PUBLISHED}&${ORDER}&limit=20`),
    timelineItems: () => list("/timeline-items", `?${PUBLISHED}&${ORDER}&limit=20`),
    whyChooseItems: () => list("/why-choose-items", `?${PUBLISHED}&${ORDER}&limit=20`),
    partnerLogos: () => list("/partner-logos", `?${PUBLISHED}&${ORDER}&limit=100`),
    submitLead: (payload) => request("/leads", { method: "POST", body: payload }),
    isCloudinaryUrl,
    buildSrcset,
    buildVariant,
    escapeHtml: (value) =>
      String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
  };
})();
