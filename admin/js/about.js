document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("aboutRoot");
  if (!root) return;

  new CMS.SingletonForm({
    container: root,
    resource: "/about-content",
    formFields: [
      { name: "heading", label: "Heading", type: "text" },
      { name: "subheading", label: "Subheading", type: "text" },
      { name: "missionTitle", label: "Mission Title", type: "text" },
      { name: "missionText", label: "Mission Text", type: "textarea" },
      { name: "visionTitle", label: "Vision Title", type: "text" },
      { name: "visionText", label: "Vision Text", type: "textarea" },
      { name: "image", label: "About Image", type: "image", folder: "about" },
    ],
  }).init();

  const valuesRoot = document.getElementById("aboutValuesRoot");
  if (valuesRoot) {
    new CMS.DataTable({
      container: valuesRoot,
      resource: "/about-values",
      title: "Values",
      singularName: "Value",
      hasStatus: true,
      softDelete: true,
      reorderable: true,
      sortableFields: ["order", "title", "createdAt"],
      defaultSort: { sortBy: "order", sortOrder: "asc" },
      columns: [
        { key: "icon", label: "Icon" },
        { key: "title", label: "Title" },
        { key: "description", label: "Description" },
        {
          key: "status",
          label: "Status",
          render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
        },
      ],
      formFields: [
        { name: "icon", label: "Icon (Font Awesome class, e.g. fa-solid fa-shield-halved)", type: "text", required: true },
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

  const timelineRoot = document.getElementById("timelineRoot");
  if (timelineRoot) {
    new CMS.DataTable({
      container: timelineRoot,
      resource: "/timeline-items",
      title: "Timeline Items",
      singularName: "Timeline Item",
      hasStatus: true,
      softDelete: true,
      reorderable: true,
      sortableFields: ["order", "year", "createdAt"],
      defaultSort: { sortBy: "order", sortOrder: "asc" },
      columns: [
        { key: "year", label: "Year" },
        { key: "title", label: "Title" },
        { key: "description", label: "Description" },
        {
          key: "status",
          label: "Status",
          render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
        },
      ],
      formFields: [
        { name: "year", label: "Year", type: "text", required: true, placeholder: "2026" },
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
});
