document.addEventListener("DOMContentLoaded", () => {
  const settingsRoot = document.getElementById("seoSettingsRoot");
  const pagesRoot = document.getElementById("seoPagesRoot");
  if (!settingsRoot || !pagesRoot) return;

  new CMS.SingletonForm({
    container: settingsRoot,
    resource: "/seo-settings",
    formFields: [
      { name: "siteUrl", label: "Site URL", type: "text", placeholder: "https://360wraps.example.com" },
      { name: "metaTitle", label: "Default Meta Title", type: "text" },
      { name: "metaDescription", label: "Default Meta Description", type: "textarea" },
      { name: "metaKeywords", label: "Default Meta Keywords", type: "text" },
      { name: "ogTitle", label: "Default Open Graph Title", type: "text" },
      { name: "ogDescription", label: "Default Open Graph Description", type: "textarea" },
      { name: "ogImage", label: "Default Open Graph Image", type: "image", folder: "settings" },
      { name: "twitterCard", label: "Default Twitter Card Type", type: "text", placeholder: "summary_large_image" },
      { name: "canonicalUrl", label: "Default Canonical URL", type: "text" },
      { name: "robotsTxt", label: "robots.txt Contents", type: "textarea", placeholder: "Leave blank to auto-generate from Site URL + sitemap." },
      {
        name: "organizationSchema",
        label: "Organization Schema.org JSON-LD",
        type: "json",
        placeholder: '{ "@context": "https://schema.org", "@type": "LocalBusiness", "name": "360 Wraps Nagercoil" }',
      },
    ],
  }).init();

  const PAGE_LABELS = {
    home: "Home",
    about: "About",
    bikes: "Bikes",
    cars: "Cars",
    gallery: "Gallery",
    contact: "Contact",
  };

  const FORM_FIELDS = [
    { name: "metaTitle", label: "Meta Title", type: "text" },
    { name: "metaDescription", label: "Meta Description", type: "textarea" },
    { name: "metaKeywords", label: "Meta Keywords", type: "text" },
    { name: "canonicalUrl", label: "Canonical URL", type: "text", placeholder: "Leave blank to auto-build from Site URL" },
    {
      name: "robotsDirective",
      label: "Robots",
      type: "select",
      options: [
        { value: "index, follow", label: "Index, Follow (default)" },
        { value: "noindex, follow", label: "No Index, Follow" },
        { value: "index, nofollow", label: "Index, No Follow" },
        { value: "noindex, nofollow", label: "No Index, No Follow" },
      ],
    },
    { name: "ogTitle", label: "Open Graph Title", type: "text", placeholder: "Defaults to Meta Title" },
    { name: "ogDescription", label: "Open Graph Description", type: "textarea", placeholder: "Defaults to Meta Description" },
    { name: "ogImage", label: "Open Graph / Social Preview Image", type: "image", folder: "seo" },
    { name: "ogType", label: "Open Graph Type", type: "text", placeholder: "website" },
    { name: "twitterCard", label: "Twitter Card Type", type: "text", placeholder: "summary_large_image" },
    {
      name: "structuredData",
      label: "Schema.org JSON-LD",
      type: "json",
      placeholder: '{ "@context": "https://schema.org", "@type": "WebPage", "name": "..." }',
    },
    { name: "includeInSitemap", label: "Include in sitemap.xml", type: "checkbox" },
    { name: "sitemapPriority", label: "Sitemap Priority (0–1)", type: "number", min: 0, max: 1 },
    {
      name: "sitemapChangeFreq",
      label: "Sitemap Change Frequency",
      type: "select",
      options: ["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"].map((v) => ({ value: v, label: v })),
    },
  ];

  function renderCard(page) {
    return `
      <div class="card seoPageCard" data-id="${page.id}">
        <h3>${API.escapeHtml(PAGE_LABELS[page.slug] || page.slug)}</h3>
        <p class="seoPagePath"><code>${API.escapeHtml(page.path)}</code></p>
        <p class="seoPageTitle">${API.escapeHtml(page.metaTitle || "—")}</p>
        <p>${API.escapeHtml((page.metaDescription || "No description set.").slice(0, 90))}</p>
        <button type="button" class="cms-btn cms-btn-primary seoEditBtn" data-id="${page.id}">Edit SEO</button>
      </div>`;
  }

  async function load() {
    pagesRoot.innerHTML = `<div class="card"><h3>Loading…</h3></div>`;
    try {
      const res = await API.request("/seo-pages?limit=20&sortBy=slug&sortOrder=asc");
      const pages = res.data;
      pagesRoot.innerHTML = pages.map(renderCard).join("");
      pagesRoot.querySelectorAll(".seoEditBtn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const page = pages.find((p) => p.id === btn.dataset.id);
          if (page) openEditModal(page);
        });
      });
    } catch (err) {
      pagesRoot.innerHTML = `<div class="card"><h3>Couldn't load pages</h3><p>${API.escapeHtml(err.message)}</p></div>`;
    }
  }

  async function openEditModal(page) {
    const values = { ...page, structuredData: page.structuredData ? JSON.stringify(page.structuredData, null, 2) : "" };
    const result = await CMS.formModal({
      title: `Edit SEO — ${PAGE_LABELS[page.slug] || page.slug}`,
      fields: FORM_FIELDS,
      values,
      submitText: "Save",
    });
    if (!result) return;

    Object.keys(result).forEach((key) => {
      if (result[key] === undefined) delete result[key];
    });

    try {
      await API.request(`/seo-pages/${page.id}`, { method: "PATCH", body: result });
      CMS.toast("SEO updated.", "success");
      load();
    } catch (err) {
      CMS.toast(err.message, "error");
    }
  }

  load();
});
