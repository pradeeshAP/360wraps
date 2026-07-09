document.addEventListener("DOMContentLoaded", () => {
  const whyChooseRoot = document.getElementById("whyChooseRoot");
  if (whyChooseRoot) {
    new CMS.DataTable({
      container: whyChooseRoot,
      resource: "/why-choose-items",
      title: "Why Choose Items",
      singularName: "Item",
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
  }

  const partnerLogosRoot = document.getElementById("partnerLogosRoot");
  if (partnerLogosRoot) {
    new CMS.DataTable({
      container: partnerLogosRoot,
      resource: "/partner-logos",
      title: "Partner Logos",
      singularName: "Logo",
      hasStatus: true,
      softDelete: true,
      reorderable: true,
      sortableFields: ["order", "name", "category", "createdAt"],
      defaultSort: { sortBy: "order", sortOrder: "asc" },
      columns: [
        {
          key: "logo",
          label: "",
          render: (item) => (item.logo ? `<img src="${API.escapeHtml(item.logo)}" class="cms-table-thumb" alt="">` : ""),
        },
        { key: "name", label: "Name" },
        { key: "category", label: "Category" },
        {
          key: "status",
          label: "Status",
          render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
        },
      ],
      formFields: [
        { name: "name", label: "Name", type: "text", required: true },
        { name: "logo", label: "Logo", type: "image", required: true, folder: "partners" },
        { name: "category", label: "Category", type: "text", required: true, placeholder: "e.g. PPF, Wraps, Sun Film, Ceramic" },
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
  }
});
