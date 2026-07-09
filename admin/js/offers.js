document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("offerRoot");
  if (!root) return;

  new CMS.DataTable({
    container: root,
    resource: "/offers",
    title: "Offers",
    singularName: "Offer",
    hasStatus: true,
    softDelete: true,
    reorderable: true,
    sortableFields: ["order", "title", "validFrom", "validTo", "createdAt"],
    defaultSort: { sortBy: "order", sortOrder: "asc" },
    columns: [
      {
        key: "image",
        label: "",
        render: (item) => (item.image ? `<img src="${API.escapeHtml(item.image)}" class="cms-table-thumb" alt="">` : ""),
      },
      { key: "title", label: "Title" },
      { key: "code", label: "Code", render: (item) => item.code || "—" },
      {
        key: "discountPercent",
        label: "Discount",
        render: (item) => (item.discountPercent ? `${item.discountPercent}%` : item.discountAmount ? `₹${item.discountAmount}` : "—"),
      },
      {
        key: "validTo",
        label: "Valid Until",
        render: (item) => (item.validTo ? new Date(item.validTo).toLocaleDateString() : "—"),
      },
      {
        key: "status",
        label: "Status",
        render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
      },
    ],
    formFields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "image", label: "Image", type: "image", folder: "offers" },
      { name: "code", label: "Coupon Code", type: "text", placeholder: "e.g. WRAP20" },
      { name: "discountPercent", label: "Discount %", type: "number", min: 0, max: 100 },
      { name: "discountAmount", label: "Discount Amount (₹)", type: "number", min: 0 },
      { name: "validFrom", label: "Valid From", type: "date" },
      { name: "validTo", label: "Valid Until", type: "date" },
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
