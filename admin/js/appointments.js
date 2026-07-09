document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("appointmentRoot");
  if (!root) return;

  const STATUSES = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"];
  const badgeClass = { PENDING: "draft", CONFIRMED: "published", COMPLETED: "published", CANCELLED: "draft", NO_SHOW: "draft" };

  new CMS.DataTable({
    container: root,
    resource: "/appointments",
    title: "Appointments",
    singularName: "Appointment",
    hasStatus: false,
    softDelete: true,
    reorderable: false,
    sortableFields: ["preferredDate", "createdAt"],
    defaultSort: { sortBy: "preferredDate", sortOrder: "asc" },
    filters: [
      { key: "status", label: "Status", options: STATUSES.map((s) => ({ value: s, label: s })) },
      { key: "vehicleType", label: "Vehicle", options: [{ value: "BIKE", label: "Bike" }, { value: "CAR", label: "Car" }] },
      { key: "serviceId", label: "Service", optionsResource: "/services", optionsLabel: "name" },
    ],
    columns: [
      { key: "name", label: "Name" },
      { key: "phone", label: "Phone" },
      {
        key: "preferredDate",
        label: "Date",
        render: (item) => new Date(item.preferredDate).toLocaleDateString(),
      },
      { key: "preferredTime", label: "Time", render: (item) => item.preferredTime || "—" },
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
      { name: "vehicleType", label: "Vehicle Type", type: "select", options: [{ value: "BIKE", label: "Bike" }, { value: "CAR", label: "Car" }] },
      { name: "preferredDate", label: "Preferred Date", type: "date", required: true },
      { name: "preferredTime", label: "Preferred Time", type: "text", placeholder: "e.g. 10:00 AM" },
      { name: "notes", label: "Notes", type: "textarea" },
      { name: "serviceId", label: "Related Service", type: "select", optionsResource: "/services", optionsLabel: "name" },
      { name: "status", label: "Status", type: "select", options: STATUSES.map((s) => ({ value: s, label: s })) },
    ],
  }).init();
});
