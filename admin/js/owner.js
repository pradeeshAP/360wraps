document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("founderRoot");
  if (!root) return;

  new CMS.DataTable({
    container: root,
    resource: "/founders",
    title: "Founders",
    singularName: "Founder",
    hasStatus: true,
    softDelete: true,
    reorderable: true,
    sortableFields: ["order", "name", "createdAt"],
    defaultSort: { sortBy: "order", sortOrder: "asc" },
    columns: [
      {
        key: "image",
        label: "",
        render: (item) => (item.image ? `<img src="${API.escapeHtml(item.image)}" class="cms-table-thumb" alt="">` : ""),
      },
      { key: "name", label: "Name" },
      { key: "title", label: "Title" },
      {
        key: "status",
        label: "Status",
        render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
      },
    ],
    formFields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "title", label: "Title", type: "text", required: true, placeholder: "Founder" },
      { name: "bio", label: "Bio", type: "textarea", required: true },
      { name: "image", label: "Photo", type: "image", required: true, folder: "founder" },
      { name: "facebook", label: "Facebook URL", type: "url" },
      { name: "instagram", label: "Instagram URL", type: "url" },
      { name: "youtube", label: "YouTube URL", type: "url" },
      { name: "linkedin", label: "LinkedIn URL", type: "url" },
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

  const featuresRoot = document.getElementById("founderFeaturesRoot");
  if (!featuresRoot) return;

  new CMS.DataTable({
    container: featuresRoot,
    resource: "/founder-features",
    title: "Founder Features",
    singularName: "Feature",
    hasStatus: true,
    softDelete: true,
    reorderable: true,
    sortableFields: ["order", "title", "createdAt"],
    defaultSort: { sortBy: "order", sortOrder: "asc" },
    columns: [
      { key: "title", label: "Title" },
      { key: "description", label: "Description" },
      {
        key: "status",
        label: "Status",
        render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
      },
    ],
    formFields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea", required: true },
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
