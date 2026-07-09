document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("heroSlideRoot");
  if (!root) return;

  [
    { id: "bikeHeroRoot", page: "bike", label: "Bike Page Hero" },
    { id: "carHeroRoot", page: "car", label: "Car Page Hero" },
    { id: "aboutHeroRoot", page: "about", label: "About Page Hero" },
  ].forEach(({ id, page, label }) => {
    const el = document.getElementById(id);
    if (!el) return;
    new CMS.SingletonForm({
      container: el,
      resource: `/page-heroes/${page}`,
      formFields: [
        { name: "image", label: `${label} Image`, type: "image", folder: "hero" },
      ],
    }).init();
  });

  new CMS.DataTable({
    container: root,
    resource: "/hero-slides",
    title: "Hero Slides",
    singularName: "Slide",
    hasStatus: true,
    softDelete: true,
    reorderable: true,
    sortableFields: ["order", "title", "createdAt"],
    defaultSort: { sortBy: "order", sortOrder: "asc" },
    columns: [
      {
        key: "image",
        label: "",
        render: (item) => (item.image ? `<img src="${API.escapeHtml(item.image)}" class="cms-table-thumb" alt="">` : ""),
      },
      { key: "title", label: "Title" },
      { key: "subtitle", label: "Subtitle", render: (item) => API.escapeHtml(item.subtitle || "—") },
      {
        key: "status",
        label: "Status",
        render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
      },
    ],
    formFields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "subtitle", label: "Subtitle", type: "text" },
      { name: "image", label: "Slide Image", type: "image", required: true, folder: "hero" },
      { name: "ctaText", label: "Button Text", type: "text", placeholder: "e.g. Book Now" },
      { name: "ctaLink", label: "Button Link", type: "text", placeholder: "e.g. /contact.html" },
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
