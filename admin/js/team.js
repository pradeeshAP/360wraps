document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("teamRoot");
  if (!root) return;

  new CMS.DataTable({
    container: root,
    resource: "/team-members",
    title: "Team Members",
    singularName: "Team Member",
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
      { key: "role", label: "Role" },
      {
        key: "status",
        label: "Status",
        render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
      },
    ],
    formFields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "role", label: "Role", type: "text", required: true },
      { name: "bio", label: "Bio", type: "textarea" },
      { name: "image", label: "Photo", type: "image", folder: "team" },
      { name: "facebook", label: "Facebook URL", type: "url" },
      { name: "instagram", label: "Instagram URL", type: "url" },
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
});
