document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("auditLogRoot");
  if (!root) return;

  const ACTIONS = [
    "CREATE", "UPDATE", "DELETE", "RESTORE", "BULK_DELETE",
    "LOGIN_SUCCESS", "LOGIN_FAILED", "LOGOUT",
    "PASSWORD_RESET_REQUESTED", "PASSWORD_RESET_COMPLETED", "PASSWORD_CHANGED",
  ];
  const ACTION_BADGE = {
    CREATE: "converted",
    UPDATE: "contacted",
    DELETE: "lost",
    RESTORE: "new",
    BULK_DELETE: "lost",
    LOGIN_SUCCESS: "converted",
    LOGIN_FAILED: "lost",
    LOGOUT: "closed",
    PASSWORD_RESET_REQUESTED: "contacted",
    PASSWORD_RESET_COMPLETED: "converted",
    PASSWORD_CHANGED: "converted",
  };

  const state = { page: 1, search: "", action: "", resource: "" };

  root.innerHTML = `
    <div class="cms-toolbar">
      <div class="cms-toolbar-left">
        <input type="search" class="cms-search" placeholder="Search audit log..." />
        <select class="cms-filter" id="auditActionFilter">
          <option value="">All actions</option>
          ${ACTIONS.map((a) => `<option value="${a}">${a.replace(/_/g, " ")}</option>`).join("")}
        </select>
        <input type="text" class="cms-filter" id="auditResourceFilter" placeholder="Resource (e.g. Blog, Lead)" style="width:180px" />
      </div>
    </div>
    <div class="cms-table-wrap">
      <table class="cms-table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Admin</th>
            <th>Action</th>
            <th>Resource</th>
            <th>Summary</th>
            <th>IP</th>
          </tr>
        </thead>
        <tbody class="cms-tbody"><tr><td colspan="6">Loading...</td></tr></tbody>
      </table>
    </div>
    <div class="cms-pagination"></div>
  `;

  const els = {
    search: root.querySelector(".cms-search"),
    actionFilter: root.querySelector("#auditActionFilter"),
    resourceFilter: root.querySelector("#auditResourceFilter"),
    tbody: root.querySelector(".cms-tbody"),
    pagination: root.querySelector(".cms-pagination"),
  };

  function timeAgo(iso) {
    const diffMs = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }

  function buildQuery() {
    const params = new URLSearchParams();
    params.set("page", state.page);
    params.set("limit", 50);
    if (state.search) params.set("search", state.search);
    if (state.action) params.set("action", state.action);
    if (state.resource) params.set("resource", state.resource);
    return params.toString();
  }

  async function load() {
    els.tbody.innerHTML = `<tr><td colspan="6">Loading...</td></tr>`;
    try {
      const res = await API.request(`/audit-logs?${buildQuery()}`);
      render(res);
    } catch (err) {
      els.tbody.innerHTML = `<tr><td colspan="6" class="cms-error-cell">Failed to load: ${API.escapeHtml(err.message)}</td></tr>`;
    }
  }

  function render(res) {
    if (!res.data.length) {
      els.tbody.innerHTML = `<tr><td colspan="6" class="cms-empty-cell">No audit log entries found.</td></tr>`;
      els.pagination.innerHTML = "";
      return;
    }

    els.tbody.innerHTML = res.data
      .map(
        (log) => `
        <tr title="${API.escapeHtml(new Date(log.createdAt).toLocaleString())}">
          <td>${timeAgo(log.createdAt)}</td>
          <td>${API.escapeHtml(log.adminEmail || "—")}</td>
          <td><span class="cms-badge cms-badge-${ACTION_BADGE[log.action] || "new"}">${API.escapeHtml(log.action.replace(/_/g, " "))}</span></td>
          <td>${API.escapeHtml(log.resource)}</td>
          <td>${API.escapeHtml(log.summary || "—")}</td>
          <td>${API.escapeHtml(log.ipAddress || "—")}</td>
        </tr>`
      )
      .join("");

    const { page, pages, total } = res;
    if (pages <= 1) {
      els.pagination.innerHTML = `<span class="cms-pagination-summary">${total} total</span>`;
      return;
    }
    let buttons = "";
    for (let p = 1; p <= pages; p++) {
      buttons += `<button type="button" class="cms-page-btn ${p === page ? "cms-active" : ""}" data-page="${p}">${p}</button>`;
    }
    els.pagination.innerHTML = `<span class="cms-pagination-summary">${total} total</span><div class="cms-page-buttons">${buttons}</div>`;
    els.pagination.querySelectorAll(".cms-page-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.page = Number(btn.dataset.page);
        load();
      });
    });
  }

  let searchTimer;
  els.search.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.search = els.search.value.trim();
      state.page = 1;
      load();
    }, 350);
  });
  els.actionFilter.addEventListener("change", () => {
    state.action = els.actionFilter.value;
    state.page = 1;
    load();
  });
  let resourceTimer;
  els.resourceFilter.addEventListener("input", () => {
    clearTimeout(resourceTimer);
    resourceTimer = setTimeout(() => {
      state.resource = els.resourceFilter.value.trim();
      state.page = 1;
      load();
    }, 350);
  });

  load();
});
