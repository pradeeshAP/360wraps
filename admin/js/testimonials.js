document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("testimonialRoot");
  if (!root) return;

  const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);

  new CMS.DataTable({
    container: root,
    resource: "/testimonials",
    title: "Testimonials",
    singularName: "Testimonial",
    hasStatus: true,
    softDelete: true,
    reorderable: true,
    sortableFields: ["order", "name", "rating", "createdAt"],
    defaultSort: { sortBy: "order", sortOrder: "asc" },
    columns: [
      {
        key: "image",
        label: "",
        render: (item) => (item.image ? `<img src="${API.escapeHtml(item.image)}" class="cms-table-thumb" alt="">` : ""),
      },
      { key: "name", label: "Name" },
      { key: "role", label: "Vehicle" },
      { key: "rating", label: "Rating", render: (item) => stars(item.rating) },
      {
        key: "isFeatured",
        label: "Featured",
        render: (item) => (item.isFeatured ? "★ Featured" : "—"),
      },
      {
        key: "status",
        label: "Status",
        render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
      },
    ],
    formFields: [
      { name: "name", label: "Customer Name", type: "text", required: true },
      { name: "role", label: "Vehicle", type: "text", required: true },
      {
        name: "rating",
        label: "Rating",
        type: "select",
        required: true,
        options: [5, 4, 3, 2, 1].map((n) => ({ value: n, label: stars(n) })),
      },
      { name: "text", label: "Review", type: "textarea", required: true },
      { name: "image", label: "Customer Image", type: "image", folder: "testimonials" },
      { name: "isFeatured", label: "Mark as featured", type: "checkbox" },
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
    defaultValues: () => ({ status: "PUBLISHED", rating: 5 }),
  }).init();
});
