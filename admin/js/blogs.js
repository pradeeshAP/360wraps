document.addEventListener("DOMContentLoaded", () => {
  const categoryRoot = document.getElementById("blogCategoryRoot");
  const blogRoot = document.getElementById("blogRoot");
  if (!categoryRoot || !blogRoot) return;

  new CMS.DataTable({
    container: categoryRoot,
    resource: "/blog-categories",
    title: "Blog Categories",
    singularName: "Category",
    slugFrom: "name",
    hasStatus: true,
    softDelete: true,
    reorderable: true,
    pageSize: 8,
    sortableFields: ["order", "name", "createdAt"],
    defaultSort: { sortBy: "order", sortOrder: "asc" },
    columns: [
      { key: "name", label: "Name" },
      {
        key: "status",
        label: "Status",
        render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
      },
    ],
    formFields: [
      { name: "name", label: "Name", type: "text", required: true },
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
    container: blogRoot,
    resource: "/blogs",
    title: "Blog Posts",
    singularName: "Blog Post",
    slugFrom: "title",
    hasStatus: true,
    softDelete: true,
    reorderable: true,
    sortableFields: ["order", "title", "publishedAt", "createdAt"],
    defaultSort: { sortBy: "publishedAt", sortOrder: "desc" },
    filters: [{ key: "categoryId", label: "Category", optionsResource: "/blog-categories", optionsLabel: "name" }],
    columns: [
      {
        key: "image",
        label: "",
        render: (item) => (item.image ? `<img src="${API.escapeHtml(item.image)}" class="cms-table-thumb" alt="">` : ""),
      },
      { key: "title", label: "Title" },
      { key: "readTime", label: "Read Time" },
      {
        key: "publishedAt",
        label: "Published",
        render: (item) => (item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : "—"),
      },
      {
        key: "isFeatured",
        label: "Featured",
        render: (item) => (item.isFeatured ? "★" : "—"),
      },
      {
        key: "status",
        label: "Status",
        render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
      },
    ],
    formFields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "image", label: "Thumbnail", type: "image", required: true, folder: "blogs" },
      { name: "excerpt", label: "Excerpt", type: "textarea" },
      { name: "content", label: "Content", type: "textarea" },
      { name: "readTime", label: "Read Time", type: "text", required: true, placeholder: "5 Min Read" },
      { name: "publishedAt", label: "Publish Date", type: "date" },
      { name: "categoryId", label: "Category", type: "select", optionsResource: "/blog-categories", optionsLabel: "name" },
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
    defaultValues: () => ({ status: "PUBLISHED" }),
  }).init();
});
