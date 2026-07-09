document.addEventListener("DOMContentLoaded", () => {
  const websiteRoot = document.getElementById("websiteSettingsRoot");
  const contactRoot = document.getElementById("contactInfoRoot");
  const socialRoot = document.getElementById("socialMediaRoot");
  if (!websiteRoot || !contactRoot || !socialRoot) return;

  new CMS.SingletonForm({
    container: websiteRoot,
    resource: "/website-settings",
    formFields: [
      { name: "siteName", label: "Site Name", type: "text", required: true },
      { name: "tagline", label: "Tagline", type: "text", required: true },
      { name: "logo", label: "Logo", type: "image", folder: "settings" },
      { name: "favicon", label: "Favicon", type: "image", folder: "settings" },
      { name: "maintenanceMode", label: "Maintenance mode", type: "checkbox" },
    ],
  }).init();

  new CMS.SingletonForm({
    container: contactRoot,
    resource: "/contact-info",
    formFields: [
      { name: "phone", label: "Phone Number", type: "text", required: true },
      { name: "whatsapp", label: "WhatsApp Number", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "address", label: "Address", type: "textarea", required: true },
      { name: "workingHours", label: "Working Hours", type: "text", required: true },
      { name: "mapEmbed", label: "Map Embed URL", type: "text" },
    ],
  }).init();

  new CMS.DataTable({
    container: socialRoot,
    resource: "/social-media",
    title: "Social Media Links",
    singularName: "Social Link",
    hasStatus: true,
    softDelete: false,
    reorderable: true,
    pageSize: 8,
    sortableFields: ["order", "platform", "createdAt"],
    defaultSort: { sortBy: "order", sortOrder: "asc" },
    columns: [
      { key: "platform", label: "Platform" },
      { key: "url", label: "URL", render: (item) => `<a href="${API.escapeHtml(item.url)}" target="_blank" rel="noopener">${API.escapeHtml(item.url)}</a>` },
      {
        key: "status",
        label: "Status",
        render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
      },
    ],
    formFields: [
      {
        name: "platform",
        label: "Platform",
        type: "select",
        required: true,
        options: ["INSTAGRAM", "FACEBOOK", "YOUTUBE", "TWITTER", "LINKEDIN", "TIKTOK", "WHATSAPP"].map((p) => ({ value: p, label: p })),
      },
      { name: "url", label: "URL", type: "url", required: true },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: [
          { value: "PUBLISHED", label: "Published" },
          { value: "DRAFT", label: "Draft" },
        ],
      },
    ],
    defaultValues: () => ({ status: "PUBLISHED" }),
  }).init();
});
