document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("enquiryRoot");
  if (!root) return;

  const STATUSES = ["PENDING", "IN_PROGRESS", "RESOLVED", "CLOSED"];
  const badgeClass = { PENDING: "draft", IN_PROGRESS: "draft", RESOLVED: "published", CLOSED: "published" };

  new CMS.DataTable({
    container: root,
    resource: "/enquiries",
    title: "Enquiries",
    singularName: "Enquiry",
    hasStatus: false,
    softDelete: true,
    reorderable: false,
    sortableFields: ["name", "createdAt"],
    defaultSort: { sortBy: "createdAt", sortOrder: "desc" },
    filters: [
      { key: "status", label: "Status", options: STATUSES.map((s) => ({ value: s, label: s })) },
      { key: "serviceId", label: "Service", optionsResource: "/services", optionsLabel: "name" },
    ],
    columns: [
      { key: "name", label: "Name" },
      { key: "phone", label: "Phone" },
      { key: "subject", label: "Subject", render: (item) => API.escapeHtml(item.subject || "—") },
      {
        key: "service",
        label: "Service",
        render: (item) => (item.service ? API.escapeHtml(item.service.name) : "—"),
      },
      {
        key: "lead",
        label: "Lead",
        render: (item) => (item.lead ? API.escapeHtml(item.lead.name) : "—"),
      },
      {
        key: "status",
        label: "Status",
        render: (item) => `<span class="cms-badge cms-badge-${badgeClass[item.status] || "draft"}">${item.status}</span>`,
      },
    ],
    formFields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone", type: "text", required: true },
      { name: "subject", label: "Subject", type: "text" },
      { name: "message", label: "Message", type: "textarea", required: true },
      { name: "serviceId", label: "Related Service", type: "select", optionsResource: "/services", optionsLabel: "name" },
      { name: "status", label: "Status", type: "select", options: STATUSES.map((s) => ({ value: s, label: s })) },
    ],
  }).init();
});
