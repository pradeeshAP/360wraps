document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("leadRoot");
  if (!root) return;

  const STATUSES = ["NEW", "CONTACTED", "CONVERTED", "LOST", "CLOSED"];
  const SOURCES = [
    { value: "contact-page", label: "Contact Form" },
    { value: "enquiry-form", label: "Enquiry" },
    { value: "appointment-form", label: "Appointment" },
  ];
  const badgeClass = {
    NEW: "new",
    CONTACTED: "contacted",
    CONVERTED: "converted",
    LOST: "lost",
    CLOSED: "closed",
  };
  const ACTIVITY_LABEL = { NOTE: "Note", EMAIL: "Email", CALL: "Call", STATUS_CHANGE: "Status", ASSIGNMENT: "Assignment" };

  let statsHost, activityHost;

  function buildStatsAndActivityShell() {
    statsHost = document.createElement("div");
    statsHost.className = "cardGrid crm-stats";
    statsHost.innerHTML = `<div class="card"><h3>Loading…</h3></div>`;

    const activitySection = document.createElement("div");
    activitySection.className = "crm-activity-section";
    activitySection.innerHTML = `<h2>Recent Activity</h2><div class="crm-activity-feed">Loading…</div>`;
    activityHost = activitySection.querySelector(".crm-activity-feed");

    root.before(activitySection);
    root.before(statsHost);
  }

  async function loadStats() {
    try {
      const res = await API.request("/leads/stats");
      const s = res.data;
      statsHost.innerHTML = `
        <div class="card"><h3>Total Leads</h3><h1>${s.total}</h1><p>All-time, excluding trash</p></div>
        <div class="card"><h3>New Today</h3><h1>${s.newToday}</h1><p>${s.newThisWeek} this week</p></div>
        <div class="card"><h3>Conversion Rate</h3><h1>${s.conversionRate}%</h1><p>${s.byStatus.CONVERTED || 0} converted</p></div>
        <div class="card"><h3>Open Pipeline</h3><h1>${(s.byStatus.NEW || 0) + (s.byStatus.CONTACTED || 0)}</h1><p>New + Contacted</p></div>
        <div class="card"><h3>Enquiries</h3><h1>${s.totalEnquiries}</h1><p>Total received</p></div>
        <div class="card"><h3>Upcoming Appointments</h3><h1>${s.upcomingAppointments}</h1><p>Pending or confirmed</p></div>
      `;
    } catch (err) {
      statsHost.innerHTML = `<div class="card"><h3>Stats unavailable</h3><p>${API.escapeHtml(err.message)}</p></div>`;
    }
  }

  function timeAgo(iso) {
    const diffMs = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }

  async function loadRecentActivity() {
    try {
      const res = await API.request("/leads/recent-activity?limit=15");
      if (!res.data.length) {
        activityHost.innerHTML = `<p class="crm-activity-empty">No activity yet.</p>`;
        return;
      }
      activityHost.innerHTML = res.data
        .map(
          (a) => `
        <div class="crm-activity-item">
          <span class="crm-timeline-type-badge crm-timeline-type-${a.type.toLowerCase()}">${ACTIVITY_LABEL[a.type] || a.type}</span>
          <div class="crm-activity-body">
            <p><strong>${API.escapeHtml(a.lead.name)}</strong> — ${API.escapeHtml(a.content)}</p>
            <span class="crm-activity-meta">${a.createdBy ? API.escapeHtml(a.createdBy.name) + " · " : ""}${timeAgo(a.createdAt)}</span>
          </div>
        </div>`
        )
        .join("");
    } catch (err) {
      activityHost.innerHTML = `<p class="crm-activity-empty">Couldn't load activity: ${API.escapeHtml(err.message)}</p>`;
    }
  }

  function exportLeads(table) {
    const params = new URLSearchParams();
    if (table.state.search) params.set("search", table.state.search);
    if (table.state.status) params.set("status", table.state.status);
    Object.entries(table.state.filters).forEach(([k, v]) => v && params.set(k, v));
    API.download(`/leads/export?${params.toString()}`, `leads-${Date.now()}.csv`).catch((err) => CMS.toast(err.message, "error"));
  }

  async function openLeadDetail(item, table) {
    let admins = [];
    try {
      admins = (await API.request("/admins/assignable")).data;
    } catch (err) {
      // Non-fatal — the assign dropdown just stays empty.
    }

    const statusOptions = STATUSES.map((s) => `<option value="${s}" ${s === item.status ? "selected" : ""}>${s}</option>`).join("");
    const assignOptions =
      `<option value="">— Unassigned —</option>` +
      admins.map((a) => `<option value="${a.id}" ${item.assignedToId === a.id ? "selected" : ""}>${API.escapeHtml(a.name)}</option>`).join("");

    const modal = CMS.openModal(`
      <div class="cms-modal-header"><h3>${API.escapeHtml(item.name)}</h3></div>
      <div class="cms-modal-body cms-modal-body-scroll">
        <div class="crm-detail-grid">
          <div><span>Email</span><strong>${API.escapeHtml(item.email)}</strong></div>
          <div><span>Phone</span><strong>${API.escapeHtml(item.phone)}</strong></div>
          <div><span>Vehicle</span><strong>${API.escapeHtml(item.vehicleType || "—")}</strong></div>
          <div><span>Source</span><strong>${API.escapeHtml(item.source || "—")}</strong></div>
          <div><span>Created</span><strong>${new Date(item.createdAt).toLocaleString()}</strong></div>
          <div><span>Service Interest</span><strong>${API.escapeHtml(item.serviceInterest || "—")}</strong></div>
        </div>
        <p class="crm-detail-message">${API.escapeHtml(item.message)}</p>

        <form class="crm-quick-edit">
          <div class="formGroup cms-form-group">
            <label>Status</label>
            <select name="status">${statusOptions}</select>
          </div>
          <div class="formGroup cms-form-group">
            <label>Assigned To</label>
            <select name="assignedToId">${assignOptions}</select>
          </div>
          <button type="submit" class="cms-btn cms-btn-primary">Save</button>
        </form>

        <h4 class="crm-timeline-heading">Activity Timeline</h4>
        <form class="crm-note-form">
          <select name="type">
            <option value="NOTE">Note</option>
            <option value="EMAIL">Email</option>
            <option value="CALL">Call</option>
          </select>
          <textarea name="content" placeholder="Log a note, email summary, or call outcome…" required></textarea>
          <button type="submit" class="cms-btn cms-btn-ghost">Add</button>
        </form>
        <div class="crm-timeline">Loading…</div>
      </div>
      <div class="cms-modal-footer">
        <button type="button" class="cms-btn cms-btn-ghost" data-act="close">Close</button>
      </div>
    `);

    modal.querySelector('[data-act="close"]').addEventListener("click", () => CMS.closeModal());

    const timelineEl = modal.querySelector(".crm-timeline");
    async function loadTimeline() {
      timelineEl.innerHTML = "Loading…";
      try {
        const res = await API.request(`/leads/${item.id}/activities`);
        if (!res.data.length) {
          timelineEl.innerHTML = `<p class="crm-activity-empty">No activity logged yet.</p>`;
          return;
        }
        timelineEl.innerHTML = res.data
          .map(
            (a) => `
          <div class="crm-timeline-item">
            <span class="crm-timeline-type-badge crm-timeline-type-${a.type.toLowerCase()}">${ACTIVITY_LABEL[a.type] || a.type}</span>
            <div class="crm-activity-body">
              <p>${API.escapeHtml(a.content)}</p>
              <span class="crm-activity-meta">${a.createdBy ? API.escapeHtml(a.createdBy.name) + " · " : ""}${timeAgo(a.createdAt)}</span>
            </div>
            ${a.type === "NOTE" || a.type === "EMAIL" || a.type === "CALL" ? `<button type="button" class="cms-icon-btn cms-icon-btn-danger crm-timeline-delete" data-id="${a.id}" title="Delete">&times;</button>` : ""}
          </div>`
          )
          .join("");
        timelineEl.querySelectorAll(".crm-timeline-delete").forEach((btn) => {
          btn.addEventListener("click", async () => {
            try {
              await API.request(`/leads/${item.id}/activities/${btn.dataset.id}`, { method: "DELETE" });
              loadTimeline();
            } catch (err) {
              CMS.toast(err.message, "error");
            }
          });
        });
      } catch (err) {
        timelineEl.innerHTML = `<p class="crm-activity-empty">Couldn't load activity: ${API.escapeHtml(err.message)}</p>`;
      }
    }
    loadTimeline();

    modal.querySelector(".crm-quick-edit").addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = new FormData(e.target);
      try {
        await API.request(`/leads/${item.id}`, {
          method: "PATCH",
          body: { status: form.get("status"), assignedToId: form.get("assignedToId") || null },
        });
        CMS.toast("Lead updated.", "success");
        Object.assign(item, { status: form.get("status"), assignedToId: form.get("assignedToId") || null });
        loadTimeline();
        table.load();
      } catch (err) {
        CMS.toast(err.message, "error");
      }
    });

    modal.querySelector(".crm-note-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = new FormData(e.target);
      const content = form.get("content").trim();
      if (!content) return;
      try {
        await API.request(`/leads/${item.id}/activities`, {
          method: "POST",
          body: { type: form.get("type"), content },
        });
        e.target.reset();
        loadTimeline();
        loadRecentActivity();
      } catch (err) {
        CMS.toast(err.message, "error");
      }
    });
  }

  buildStatsAndActivityShell();
  loadStats();
  loadRecentActivity();

  const table = new CMS.DataTable({
    container: root,
    resource: "/leads",
    title: "Leads",
    singularName: "Lead",
    hasStatus: false,
    softDelete: true,
    reorderable: false,
    bulkDeletable: true,
    sortableFields: ["name", "createdAt"],
    defaultSort: { sortBy: "createdAt", sortOrder: "desc" },
    filters: [
      { key: "status", label: "Status", options: STATUSES.map((s) => ({ value: s, label: s })) },
      { key: "assignedToId", label: "Assignee", optionsResource: "/admins/assignable", optionsLabel: "name" },
      { key: "source", label: "Source", options: SOURCES },
    ],
    columns: [
      { key: "name", label: "Name" },
      { key: "phone", label: "Phone" },
      { key: "email", label: "Email" },
      { key: "message", label: "Message", render: (item) => API.escapeHtml(item.message).slice(0, 60) },
      {
        key: "status",
        label: "Status",
        render: (item) => `<span class="cms-badge cms-badge-${badgeClass[item.status] || "new"}">${item.status}</span>`,
      },
      { key: "assignedTo", label: "Assigned To", render: (item) => (item.assignedTo ? API.escapeHtml(item.assignedTo.name) : "—") },
      { key: "source", label: "Source", render: (item) => API.escapeHtml(item.source || "—") },
    ],
    formFields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone", type: "text", required: true },
      { name: "message", label: "Message", type: "textarea", required: true },
      { name: "status", label: "Status", type: "select", options: STATUSES.map((s) => ({ value: s, label: s })) },
    ],
  });

  // Reuse the engine's Add-Lead create flow untouched; substitute the rich
  // CRM detail view (status/assign/notes/timeline) in place of the plain
  // edit form whenever a row is opened — see openLeadDetail() above.
  const originalOpenForm = table.openForm.bind(table);
  table.openForm = (item) => (item ? openLeadDetail(item, table) : originalOpenForm(item));

  table.init().then(() => {
    const toolbar = root.querySelector(".cms-toolbar");
    if (!toolbar) return;
    const exportBtn = document.createElement("button");
    exportBtn.type = "button";
    exportBtn.className = "cms-btn cms-btn-ghost";
    exportBtn.textContent = "Export CSV";
    exportBtn.addEventListener("click", () => exportLeads(table));
    toolbar.querySelector(".cms-add-btn").before(exportBtn);
  });
});
