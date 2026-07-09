document.addEventListener("DOMContentLoaded", () => {
  const categoryRoot = document.getElementById("serviceCategoryRoot");
  const serviceRoot = document.getElementById("serviceRoot");
  if (!categoryRoot || !serviceRoot) return;

  new CMS.DataTable({
    container: categoryRoot,
    resource: "/service-categories",
    title: "Service Categories",
    singularName: "Category",
    slugFrom: "name",
    hasStatus: true,
    softDelete: true,
    reorderable: true,
    sortableFields: ["order", "name", "createdAt"],
    defaultSort: { sortBy: "order", sortOrder: "asc" },
    pageSize: 8,
    columns: [
      { key: "name", label: "Name" },
      { key: "description", label: "Description", render: (item) => API.escapeHtml(item.description || "—") },
      {
        key: "status",
        label: "Status",
        render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
      },
    ],
    formFields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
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

  new CMS.DataTable({
    container: serviceRoot,
    resource: "/services",
    title: "Services",
    singularName: "Service",
    slugFrom: "name",
    hasStatus: true,
    softDelete: true,
    reorderable: true,
    sortableFields: ["order", "name", "price", "createdAt"],
    defaultSort: { sortBy: "order", sortOrder: "asc" },
    filters: [{ key: "categoryId", label: "Category", optionsResource: "/service-categories", optionsLabel: "name" }],
    columns: [
      {
        key: "image",
        label: "",
        render: (item) => (item.image ? `<img src="${API.escapeHtml(item.image)}" class="cms-table-thumb" alt="">` : ""),
      },
      { key: "name", label: "Name" },
      { key: "price", label: "Price", render: (item) => (item.price ? "₹" + Number(item.price).toLocaleString("en-IN") : "—") },
      {
        key: "category",
        label: "Category",
        render: (item) => (item.category ? API.escapeHtml(item.category.name) : "—"),
      },
      {
        key: "status",
        label: "Status",
        render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
      },
    ],
    formFields: [
      { name: "name", label: "Service Name", type: "text", required: true },
      { name: "image", label: "Image", type: "image", required: true, folder: "services" },
      { name: "description", label: "Description", type: "textarea", required: true },
      { name: "price", label: "Price (₹)", type: "number", min: 0 },
      { name: "categoryId", label: "Category", type: "select", optionsResource: "/service-categories", optionsLabel: "name" },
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
