document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("packageRoot");
  if (!root) return;

  new CMS.DataTable({
    container: root,
    resource: "/packages",
    title: "Packages",
    singularName: "Package",
    slugFrom: "name",
    hasStatus: true,
    softDelete: true,
    reorderable: false,
    sortableFields: ["name", "price", "createdAt"],
    defaultSort: { sortBy: "createdAt", sortOrder: "desc" },
    columns: [
      { key: "name", label: "Package", render: (item) => `${API.escapeHtml(item.name)}${item.popular ? " ⭐" : ""}` },
      { key: "price", label: "Price", render: (item) => "₹" + Number(item.price).toLocaleString("en-IN") },
      {
        key: "status",
        label: "Status",
        render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
      },
    ],
    formFields: [
      { name: "name", label: "Package Name", type: "text", required: true },
      { name: "price", label: "Price (₹)", type: "number", required: true, min: 0 },
      { name: "features", label: "Features", type: "list", placeholder: "One feature per line" },
      { name: "popular", label: "Mark as popular", type: "checkbox" },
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
