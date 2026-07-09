document.addEventListener("DOMContentLoaded", () => {
  const bikeBrandRoot = document.getElementById("bikeBrandRoot");
  if (!bikeBrandRoot) return;

  function brandTable(container, resource, folder) {
    return new CMS.DataTable({
      container,
      resource,
      title: "Brands",
      singularName: "Brand",
      slugFrom: "name",
      hasStatus: true,
      softDelete: true,
      reorderable: true,
      pageSize: 8,
      sortableFields: ["order", "name", "createdAt"],
      defaultSort: { sortBy: "order", sortOrder: "asc" },
      columns: [
        {
          key: "logo",
          label: "",
          render: (item) => (item.logo ? `<img src="${API.escapeHtml(item.logo)}" class="cms-table-thumb" alt="">` : ""),
        },
        { key: "name", label: "Name" },
        {
          key: "status",
          label: "Status",
          render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
        },
      ],
      formFields: [
        { name: "name", label: "Brand Name", type: "text", required: true },
        { name: "logo", label: "Logo", type: "image", required: true, folder },
        { name: "banner", label: "Banner (shown on the gallery page when this brand is filtered)", type: "image", folder },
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
    });
  }

  function modelTable(container, resource, brandResource, brandKey, folder) {
    return new CMS.DataTable({
      container,
      resource,
      title: "Models",
      singularName: "Model",
      slugFrom: "name",
      hasStatus: true,
      softDelete: true,
      reorderable: true,
      pageSize: 8,
      sortableFields: ["order", "name", "createdAt"],
      defaultSort: { sortBy: "order", sortOrder: "asc" },
      filters: [{ key: brandKey, label: "Brand", optionsResource: brandResource, optionsLabel: "name" }],
      columns: [
        {
          key: "image",
          label: "",
          render: (item) => (item.image ? `<img src="${API.escapeHtml(item.image)}" class="cms-table-thumb" alt="">` : ""),
        },
        { key: "name", label: "Model" },
        {
          key: "status",
          label: "Status",
          render: (item) => `<span class="cms-badge cms-badge-${item.status.toLowerCase()}">${item.status}</span>`,
        },
      ],
      formFields: [
        { name: "name", label: "Model Name", type: "text", required: true },
        { name: brandKey, label: "Brand", type: "select", required: true, optionsResource: brandResource, optionsLabel: "name" },
        { name: "image", label: "Image", type: "image", folder },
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
    });
  }

  brandTable(document.getElementById("bikeBrandRoot"), "/bike-brands", "bike-brands").init();
  modelTable(document.getElementById("bikeModelRoot"), "/bike-models", "/bike-brands", "bikeBrandId", "bike-models").init();
  brandTable(document.getElementById("carBrandRoot"), "/car-brands", "car-brands").init();
  modelTable(document.getElementById("carModelRoot"), "/car-models", "/car-brands", "carBrandId", "car-models").init();
});
