// Generic CMS engine shared by every admin module: toast notifications, a
// modal system (confirmations + auto-generated forms), and a full-featured
// data table (search/filter/sort/pagination/status/soft-delete/reorder).
// Per-module pages only supply a small config object — see admin/js/*.cms.js.
(function () {
  /* ----------------------------- Toasts ----------------------------- */

  function ensureToastHost() {
    let host = document.getElementById("cmsToastHost");
    if (!host) {
      host = document.createElement("div");
      host.id = "cmsToastHost";
      host.className = "cms-toast-host";
      document.body.appendChild(host);
    }
    return host;
  }

  function toast(message, type = "success", duration = 3500) {
    const host = ensureToastHost();
    const el = document.createElement("div");
    el.className = `cms-toast cms-toast-${type}`;
    el.innerHTML = `<span>${API.escapeHtml(message)}</span><button class="cms-toast-close" aria-label="Dismiss">&times;</button>`;
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add("cms-toast-show"));

    let timer = setTimeout(dismiss, duration);
    function dismiss() {
      clearTimeout(timer);
      el.classList.remove("cms-toast-show");
      setTimeout(() => el.remove(), 250);
    }
    el.querySelector(".cms-toast-close").addEventListener("click", dismiss);
  }

  /* ------------------------------ Modal ------------------------------ */

  function ensureModalHost() {
    let host = document.getElementById("cmsModalHost");
    if (!host) {
      host = document.createElement("div");
      host.id = "cmsModalHost";
      document.body.appendChild(host);
    }
    return host;
  }

  function closeModal() {
    const host = document.getElementById("cmsModalHost");
    if (!host) return;
    const overlay = host.querySelector(".cms-modal-overlay");
    if (overlay) {
      overlay.classList.remove("cms-modal-open");
      host._closeTimer = setTimeout(() => {
        if (host._closeTimer) host.innerHTML = "";
      }, 200);
    }
  }

  function openModal(innerHtml) {
    const host = ensureModalHost();
    clearTimeout(host._closeTimer);
    host._closeTimer = null;
    host.innerHTML = `<div class="cms-modal-overlay"><div class="cms-modal">${innerHtml}</div></div>`;
    const overlay = host.querySelector(".cms-modal-overlay");
    requestAnimationFrame(() => overlay.classList.add("cms-modal-open"));
    overlay.addEventListener("mousedown", (e) => {
      if (e.target === overlay) closeModal();
    });
    return host.querySelector(".cms-modal");
  }

  function confirmModal(message, opts = {}) {
    const { title = "Are you sure?", confirmText = "Confirm", cancelText = "Cancel", danger = true } = opts;
    return new Promise((resolve) => {
      const modal = openModal(`
        <div class="cms-modal-header"><h3>${API.escapeHtml(title)}</h3></div>
        <div class="cms-modal-body"><p>${API.escapeHtml(message)}</p></div>
        <div class="cms-modal-footer">
          <button type="button" class="cms-btn cms-btn-ghost" data-act="cancel">${API.escapeHtml(cancelText)}</button>
          <button type="button" class="cms-btn ${danger ? "cms-btn-danger" : "cms-btn-primary"}" data-act="ok">${API.escapeHtml(confirmText)}</button>
        </div>
      `);
      modal.querySelector('[data-act="cancel"]').addEventListener("click", () => {
        closeModal();
        resolve(false);
      });
      modal.querySelector('[data-act="ok"]').addEventListener("click", () => {
        closeModal();
        resolve(true);
      });
    });
  }

  /** Renders a field's input markup. `value` is the current/default value. */
  function renderField(field, value) {
    const id = `cmsField_${field.name}`;
    const required = field.required ? "required" : "";
    const label = `<label for="${id}">${API.escapeHtml(field.label)}${field.required ? " *" : ""}</label>`;

    if (field.type === "textarea") {
      return `<div class="formGroup cms-form-group"><label for="${id}">${API.escapeHtml(field.label)}${field.required ? " *" : ""}</label><textarea id="${id}" name="${field.name}" ${required} placeholder="${API.escapeHtml(field.placeholder || "")}">${API.escapeHtml(value ?? "")}</textarea></div>`;
    }
    if (field.type === "checkbox") {
      return `<div class="formGroup cms-form-group cms-checkbox-group"><label class="cms-checkbox-label"><input type="checkbox" id="${id}" name="${field.name}" ${value ? "checked" : ""}> ${API.escapeHtml(field.label)}</label></div>`;
    }
    if (field.type === "select") {
      const options = (field.options || [])
        .map((opt) => `<option value="${API.escapeHtml(opt.value)}" ${String(opt.value) === String(value ?? "") ? "selected" : ""}>${API.escapeHtml(opt.label)}</option>`)
        .join("");
      const blank = field.required ? "" : `<option value="">${API.escapeHtml(field.blankLabel || "— None —")}</option>`;
      return `<div class="formGroup cms-form-group">${label}<select id="${id}" name="${field.name}" ${required}>${blank}${options}</select></div>`;
    }
    if (field.type === "image") {
      const hasValue = Boolean(value);
      const preview = hasValue ? `<img src="${API.escapeHtml(value)}" class="cms-image-preview" alt="">` : "";
      const removeBtn = !field.required && hasValue ? `<button type="button" class="cms-btn cms-btn-ghost cms-image-remove-btn" data-image-remove="${field.name}">Remove image</button>` : "";
      return `<div class="formGroup cms-form-group">${label}<div class="cms-image-field" data-current="${API.escapeHtml(value || "")}">${preview}<input type="file" id="${id}" name="${field.name}" accept="image/*" data-image-field="1">${removeBtn}<input type="hidden" data-image-value="${field.name}" value="${API.escapeHtml(value || "")}"></div></div>`;
    }
    if (field.type === "list") {
      const text = Array.isArray(value) ? value.join("\n") : "";
      return `<div class="formGroup cms-form-group">${label}<textarea id="${id}" name="${field.name}" data-list-field="1" placeholder="${API.escapeHtml(field.placeholder || "One item per line")}">${API.escapeHtml(text)}</textarea></div>`;
    }
    if (field.type === "json") {
      const text = value && typeof value === "object" ? JSON.stringify(value, null, 2) : value || "";
      return `<div class="formGroup cms-form-group">${label}<textarea id="${id}" name="${field.name}" data-json-field="1" class="cms-json-field" placeholder="${API.escapeHtml(field.placeholder || "{ }")}">${API.escapeHtml(text)}</textarea></div>`;
    }
    if (field.type === "date") {
      const v = value ? String(value).slice(0, 10) : "";
      return `<div class="formGroup cms-form-group">${label}<input type="date" id="${id}" name="${field.name}" value="${API.escapeHtml(v)}" ${required}></div>`;
    }
    if (field.type === "number") {
      return `<div class="formGroup cms-form-group">${label}<input type="number" id="${id}" name="${field.name}" value="${value ?? ""}" ${required} ${field.min !== undefined ? `min="${field.min}"` : ""} ${field.max !== undefined ? `max="${field.max}"` : ""}></div>`;
    }
    return `<div class="formGroup cms-form-group">${label}<input type="${field.type || "text"}" id="${id}" name="${field.name}" value="${API.escapeHtml(value ?? "")}" ${required} placeholder="${API.escapeHtml(field.placeholder || "")}"></div>`;
  }

  async function collectFormValues(modal, fields) {
    const values = {};
    for (const field of fields) {
      const el = modal.querySelector(`[name="${field.name}"]`);
      if (!el) continue;

      if (field.type === "checkbox") {
        values[field.name] = el.checked;
      } else if (field.type === "image") {
        const wrapper = modal.querySelector(`.cms-image-field input[data-image-field][name="${field.name}"]`).closest(".cms-image-field");
        const fileInput = wrapper.querySelector("input[type=file]");
        const hidden = wrapper.querySelector("input[data-image-value]");
        const original = wrapper.dataset.current || "";
        if (fileInput.files && fileInput.files[0]) {
          values[field.name] = await API.uploadImage(fileInput.files[0], field.folder || "general", original || undefined);
        } else if (wrapper.dataset.removed === "1") {
          values[field.name] = null;
        } else {
          values[field.name] = hidden.value || undefined;
        }
      } else if (field.type === "list") {
        values[field.name] = el.value
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
      } else if (field.type === "number") {
        values[field.name] = el.value === "" ? undefined : Number(el.value);
      } else if (field.type === "date") {
        values[field.name] = el.value || undefined;
      } else if (field.type === "json") {
        const raw = el.value.trim();
        if (!raw) {
          values[field.name] = null;
        } else {
          try {
            values[field.name] = JSON.parse(raw);
          } catch (err) {
            throw new Error(`${field.label}: invalid JSON — ${err.message}`);
          }
        }
      } else {
        values[field.name] = el.value;
      }
    }
    return values;
  }

  /**
   * Wires `field.dependsOn`/`field.loadOptions` cascading selects (e.g. Model
   * options narrow to whichever Brand is selected, Brand options narrow to
   * whichever Type is selected). Runs once on open (to populate dependent
   * selects and preserve the edit-mode value), then again on every change of
   * a parent field. `loadOptions(parentValue)` may return an array or a
   * promise of one; an empty/falsy parentValue yields no options.
   */
  async function wireCascadingSelects(modal, fields, values) {
    const cascading = fields.filter((f) => f.dependsOn && f.loadOptions);

    async function refresh(field, preserveValue) {
      const parentEl = modal.querySelector(`[name="${field.dependsOn}"]`);
      const childEl = modal.querySelector(`[name="${field.name}"]`);
      if (!parentEl || !childEl) return;
      const parentValue = parentEl.value;
      const options = parentValue ? (await field.loadOptions(parentValue)) || [] : [];
      const blank = field.required ? "" : `<option value="">${API.escapeHtml(field.blankLabel || "— None —")}</option>`;
      childEl.innerHTML = blank + options.map((opt) => `<option value="${API.escapeHtml(opt.value)}">${API.escapeHtml(opt.label)}</option>`).join("");
      if (preserveValue && options.some((o) => String(o.value) === String(preserveValue))) {
        childEl.value = preserveValue;
      } else {
        childEl.value = "";
        childEl.dispatchEvent(new Event("change"));
      }
    }

    cascading.forEach((field) => {
      const parentEl = modal.querySelector(`[name="${field.dependsOn}"]`);
      if (parentEl) parentEl.addEventListener("change", () => refresh(field, null));
    });

    for (const field of cascading) {
      await refresh(field, values[field.name]);
    }
  }

  function formModal(config) {
    const { title, fields, values = {}, submitText = "Save" } = config;
    return new Promise((resolve) => {
      const modal = openModal(`
        <form class="cms-modal-form">
          <div class="cms-modal-header"><h3>${API.escapeHtml(title)}</h3></div>
          <div class="cms-modal-body cms-modal-body-scroll">
            ${fields.map((f) => renderField(f, values[f.name])).join("")}
          </div>
          <div class="cms-modal-footer">
            <button type="button" class="cms-btn cms-btn-ghost" data-act="cancel">Cancel</button>
            <button type="submit" class="cms-btn cms-btn-primary" data-act="submit">${API.escapeHtml(submitText)}</button>
          </div>
        </form>
      `);

      wireCascadingSelects(modal, fields, values);

      modal.querySelectorAll('input[data-image-field]').forEach((input) => {
        input.addEventListener("change", () => {
          if (!input.files || !input.files[0]) return;
          const wrapper = input.closest(".cms-image-field");
          const reader = new FileReader();
          reader.onload = () => {
            let img = wrapper.querySelector("img.cms-image-preview");
            if (!img) {
              img = document.createElement("img");
              img.className = "cms-image-preview";
              wrapper.prepend(img);
            }
            img.src = reader.result;
          };
          reader.readAsDataURL(input.files[0]);
        });
      });

      modal.querySelectorAll("[data-image-remove]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const wrapper = btn.closest(".cms-image-field");
          wrapper.dataset.removed = "1";
          const img = wrapper.querySelector("img.cms-image-preview");
          if (img) img.remove();
          wrapper.querySelector("input[type=file]").value = "";
          wrapper.querySelector("input[data-image-value]").value = "";
          btn.remove();
        });
      });

      modal.querySelector('[data-act="cancel"]').addEventListener("click", () => {
        closeModal();
        resolve(null);
      });

      modal.querySelector("form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const submitBtn = modal.querySelector('[data-act="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = "Saving...";
        try {
          const result = await collectFormValues(modal, fields);
          closeModal();
          resolve(result);
        } catch (err) {
          toast(err.message || "Failed to save image.", "error");
          submitBtn.disabled = false;
          submitBtn.textContent = config.submitText || "Save";
        }
      });
    });
  }

  /* --------------------------- Data Table ---------------------------- */

  class DataTable {
    constructor(config) {
      this.config = config;
      this.root = typeof config.container === "string" ? document.querySelector(config.container) : config.container;
      this.state = {
        page: 1,
        limit: config.pageSize || 10,
        search: "",
        status: "",
        view: "active", // active | trash
        sortBy: (config.defaultSort && config.defaultSort.sortBy) || "",
        sortOrder: (config.defaultSort && config.defaultSort.sortOrder) || "asc",
        filters: {},
        items: [],
        total: 0,
        pages: 1,
        selected: new Set(),
      };
      this.optionCache = {};
    }

    async init() {
      this.root.innerHTML = `
        <div class="cms-toolbar">
          <div class="cms-toolbar-left">
            <input type="search" class="cms-search" placeholder="Search ${API.escapeHtml(this.config.title.toLowerCase())}..." />
            ${this.config.hasStatus ? `
              <select class="cms-filter cms-status-filter">
                <option value="">All statuses</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </select>` : ""}
            ${(this.config.filters || []).map((f) => `<select class="cms-filter" data-filter-key="${f.key}"><option value="">${API.escapeHtml(f.allLabel || "All " + f.label)}</option></select>`).join("")}
            ${this.config.softDelete ? `
              <div class="cms-view-toggle">
                <button type="button" class="cms-view-btn cms-view-active-btn cms-active" data-view="active">Active</button>
                <button type="button" class="cms-view-btn cms-view-trash-btn" data-view="trash">Trash</button>
              </div>` : ""}
          </div>
          <button type="button" class="cms-btn cms-btn-primary cms-add-btn">+ Add ${API.escapeHtml(this.config.singularName || this.config.title)}</button>
        </div>
        ${this.config.bulkDeletable ? `<div class="cms-bulk-bar" style="display:none"><span class="cms-bulk-count"></span><button type="button" class="cms-btn cms-btn-danger cms-bulk-delete-btn">Delete selected</button></div>` : ""}
        <div class="cms-table-wrap">
          <table class="cms-table">
            <thead><tr>${this.renderHeaderCells()}</tr></thead>
            <tbody class="cms-tbody"><tr><td colspan="${this.colCount()}">Loading...</td></tr></tbody>
          </table>
        </div>
        <div class="cms-pagination"></div>
      `;

      this.els = {
        search: this.root.querySelector(".cms-search"),
        statusFilter: this.root.querySelector(".cms-status-filter"),
        tbody: this.root.querySelector(".cms-tbody"),
        pagination: this.root.querySelector(".cms-pagination"),
        addBtn: this.root.querySelector(".cms-add-btn"),
        bulkBar: this.root.querySelector(".cms-bulk-bar"),
      };

      this.bindToolbar();
      await this.loadFilterOptions();
      await this.load();
    }

    colCount() {
      return this.config.columns.length + 1 + (this.config.reorderable ? 1 : 0) + (this.config.bulkDeletable ? 1 : 0);
    }

    renderHeaderCells() {
      const selectCol = this.config.bulkDeletable ? `<th class="cms-select-col"><input type="checkbox" class="cms-select-all"></th>` : "";
      const dragCol = this.config.reorderable ? `<th class="cms-drag-col"></th>` : "";
      const cols = this.config.columns
        .map((col) => {
          const sortable = this.config.sortableFields && this.config.sortableFields.includes(col.key);
          const active = this.state.sortBy === col.key;
          const arrow = active ? (this.state.sortOrder === "desc" ? " &#9660;" : " &#9650;") : "";
          return sortable
            ? `<th class="cms-sortable ${active ? "cms-sort-active" : ""}" data-sort="${col.key}">${API.escapeHtml(col.label)}${arrow}</th>`
            : `<th>${API.escapeHtml(col.label)}</th>`;
        })
        .join("");
      return selectCol + dragCol + cols + `<th class="cms-actions-col">Actions</th>`;
    }

    bindToolbar() {
      let searchTimer;
      this.els.search.addEventListener("input", () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
          this.state.search = this.els.search.value.trim();
          this.state.page = 1;
          this.load();
        }, 350);
      });

      if (this.els.statusFilter) {
        this.els.statusFilter.addEventListener("change", () => {
          this.state.status = this.els.statusFilter.value;
          this.state.page = 1;
          this.load();
        });
      }

      this.root.querySelectorAll("[data-filter-key]").forEach((select) => {
        select.addEventListener("change", () => {
          this.state.filters[select.dataset.filterKey] = select.value;
          this.state.page = 1;
          this.load();
        });
      });

      this.root.querySelectorAll(".cms-view-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.root.querySelectorAll(".cms-view-btn").forEach((b) => b.classList.remove("cms-active"));
          btn.classList.add("cms-active");
          this.state.view = btn.dataset.view;
          this.state.page = 1;
          this.load();
        });
      });

      this.root.querySelectorAll("[data-sort]").forEach((th) => {
        th.addEventListener("click", () => {
          const key = th.dataset.sort;
          if (this.state.sortBy === key) {
            this.state.sortOrder = this.state.sortOrder === "asc" ? "desc" : "asc";
          } else {
            this.state.sortBy = key;
            this.state.sortOrder = "asc";
          }
          this.load();
        });
      });

      this.els.addBtn.addEventListener("click", () => this.openForm());

      if (this.els.bulkBar) {
        this.els.bulkBar.querySelector(".cms-bulk-delete-btn").addEventListener("click", () => this.bulkDelete());
      }

      const selectAll = this.root.querySelector(".cms-select-all");
      if (selectAll) {
        selectAll.addEventListener("change", () => {
          this.state.items.forEach((item) => {
            if (selectAll.checked) this.state.selected.add(item.id);
            else this.state.selected.delete(item.id);
          });
          this.render();
        });
      }
    }

    renderBulkBar() {
      if (!this.els.bulkBar) return;
      const count = this.state.selected.size;
      this.els.bulkBar.style.display = count ? "flex" : "none";
      this.els.bulkBar.querySelector(".cms-bulk-count").textContent = `${count} selected`;
      const selectAll = this.root.querySelector(".cms-select-all");
      if (selectAll) {
        const idsOnPage = this.state.items.map((i) => i.id);
        selectAll.checked = idsOnPage.length > 0 && idsOnPage.every((id) => this.state.selected.has(id));
      }
    }

    async bulkDelete() {
      const count = this.state.selected.size;
      if (!count) return;
      const ok = await CMS.confirm(`Delete ${count} selected ${this.config.singularName || "item"}(s)? ${this.config.softDelete ? "They can be restored from Trash." : "This cannot be undone."}`, {
        title: "Confirm bulk delete",
      });
      if (!ok) return;
      try {
        await API.request(`${this.config.resource}/bulk-delete`, { method: "POST", body: { ids: Array.from(this.state.selected) } });
        CMS.toast(`${count} item(s) deleted.`, "success");
        this.state.selected.clear();
        this.load();
      } catch (err) {
        CMS.toast(err.message, "error");
      }
    }

    async loadFilterOptions() {
      for (const f of this.config.filters || []) {
        if (f.options) {
          const select = this.root.querySelector(`[data-filter-key="${f.key}"]`);
          select.insertAdjacentHTML("beforeend", f.options.map((opt) => `<option value="${API.escapeHtml(opt.value)}">${API.escapeHtml(opt.label)}</option>`).join(""));
          continue;
        }
        if (!f.optionsResource) continue;
        try {
          const res = await API.request(`${f.optionsResource}?limit=100`);
          this.optionCache[f.key] = res.data;
          const select = this.root.querySelector(`[data-filter-key="${f.key}"]`);
          const fieldDef = (this.config.formFields || []).find((ff) => ff.name === f.key);
          select.insertAdjacentHTML(
            "beforeend",
            res.data.map((item) => `<option value="${item.id}">${API.escapeHtml(item[f.optionsLabel || "name"])}</option>`).join("")
          );
          if (fieldDef && fieldDef.type === "select") {
            fieldDef.options = res.data.map((item) => ({ value: item.id, label: item[f.optionsLabel || "name"] }));
          }
        } catch (err) {
          // Non-fatal — filter just stays empty.
        }
      }

      await this.refreshFormFieldOptions();
    }

    /** Re-fetches options for select fields backed by a live resource (e.g. categoryId) — called on init and again every time the form opens, so a record created moments ago (like a new category) is immediately selectable. */
    async refreshFormFieldOptions() {
      for (const field of this.config.formFields || []) {
        if (field.type === "select" && field.optionsResource) {
          try {
            const res = await API.request(`${field.optionsResource}?limit=100`);
            field.options = res.data.map((item) => ({ value: item.id, label: item[field.optionsLabel || "name"] }));
          } catch (err) {
            field.options = field.options || [];
          }
        }
      }
    }

    buildQuery() {
      const params = new URLSearchParams();
      params.set("page", this.state.page);
      params.set("limit", this.state.limit);
      if (this.state.search) params.set("search", this.state.search);
      if (this.state.status) params.set("status", this.state.status);
      if (this.state.view === "trash") params.set("deleted", "true");
      if (this.state.sortBy) {
        params.set("sortBy", this.state.sortBy);
        params.set("sortOrder", this.state.sortOrder);
      }
      for (const [key, value] of Object.entries(this.state.filters)) {
        if (value) params.set(key, value);
      }
      return params.toString();
    }

    async load() {
      this.els.tbody.innerHTML = `<tr><td colspan="${this.colCount()}">Loading...</td></tr>`;
      this.state.selected.clear();
      try {
        const res = await API.request(`${this.config.resource}?${this.buildQuery()}`);
        this.state.items = res.data;
        this.state.total = res.total;
        this.state.pages = res.pages || 1;
        this.render();
      } catch (err) {
        this.els.tbody.innerHTML = `<tr><td colspan="${this.colCount()}" class="cms-error-cell">Failed to load: ${API.escapeHtml(err.message)}</td></tr>`;
      }
    }

    render() {
      this.root.querySelectorAll("[data-sort]").forEach((th) => {
        const active = this.state.sortBy === th.dataset.sort;
        th.classList.toggle("cms-sort-active", active);
      });

      if (!this.state.items.length) {
        this.els.tbody.innerHTML = `<tr><td colspan="${this.colCount()}" class="cms-empty-cell">No ${API.escapeHtml(this.config.title.toLowerCase())} found.</td></tr>`;
        this.els.pagination.innerHTML = "";
        this.renderBulkBar();
        return;
      }

      this.els.tbody.innerHTML = this.state.items.map((item) => this.renderRow(item)).join("");
      this.bindRowEvents();
      this.renderPagination();
      this.renderBulkBar();
      if (this.config.reorderable && this.state.view === "active") this.enableDragReorder();
    }

    renderRow(item) {
      const selectCell = this.config.bulkDeletable && this.state.view === "active" ? `<td class="cms-select-col"><input type="checkbox" class="cms-row-select" data-id="${item.id}" ${this.state.selected.has(item.id) ? "checked" : ""}></td>` : this.config.bulkDeletable ? `<td class="cms-select-col"></td>` : "";
      const dragCell = this.config.reorderable && this.state.view === "active" ? `<td class="cms-drag-col"><span class="cms-drag-handle" title="Drag to reorder">&#9776;</span></td>` : this.config.reorderable ? `<td class="cms-drag-col"></td>` : "";
      const cells = this.config.columns
        .map((col) => `<td>${col.render ? col.render(item) : API.escapeHtml(item[col.key] ?? "")}</td>`)
        .join("");

      const isTrash = this.state.view === "trash";
      const actions = isTrash
        ? `<button class="cms-icon-btn cms-restore-btn" data-id="${item.id}" title="Restore">&#8635; Restore</button>`
        : `
          <button class="cms-icon-btn cms-edit-btn" data-id="${item.id}" title="Edit">Edit</button>
          <button class="cms-icon-btn cms-icon-btn-danger cms-delete-btn" data-id="${item.id}" title="Delete">Delete</button>`;

      return `<tr data-id="${item.id}">${selectCell}${dragCell}${cells}<td class="cms-actions-col">${actions}</td></tr>`;
    }

    bindRowEvents() {
      this.els.tbody.querySelectorAll(".cms-row-select").forEach((checkbox) => {
        checkbox.addEventListener("change", () => {
          if (checkbox.checked) this.state.selected.add(checkbox.dataset.id);
          else this.state.selected.delete(checkbox.dataset.id);
          this.renderBulkBar();
        });
      });

      this.els.tbody.querySelectorAll(".cms-edit-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = this.state.items.find((i) => i.id === btn.dataset.id);
          if (item) this.openForm(item);
        });
      });

      this.els.tbody.querySelectorAll(".cms-delete-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const ok = await CMS.confirm(`Delete this ${this.config.singularName || "item"}? ${this.config.softDelete ? "It can be restored from Trash." : "This cannot be undone."}`, {
            title: "Confirm delete",
          });
          if (!ok) return;
          try {
            await API.request(`${this.config.resource}/${btn.dataset.id}`, { method: "DELETE" });
            CMS.toast(`${this.config.singularName || "Item"} deleted.`, "success");
            this.load();
          } catch (err) {
            CMS.toast(err.message, "error");
          }
        });
      });

      this.els.tbody.querySelectorAll(".cms-restore-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          try {
            await API.request(`${this.config.resource}/${btn.dataset.id}/restore`, { method: "PATCH" });
            CMS.toast(`${this.config.singularName || "Item"} restored.`, "success");
            this.load();
          } catch (err) {
            CMS.toast(err.message, "error");
          }
        });
      });
    }

    enableDragReorder() {
      let dragEl = null;
      this.els.tbody.querySelectorAll("tr").forEach((row) => {
        const handle = row.querySelector(".cms-drag-handle");
        if (!handle) return;
        row.draggable = true;
        row.addEventListener("dragstart", () => {
          dragEl = row;
          row.classList.add("cms-dragging");
        });
        row.addEventListener("dragend", () => {
          row.classList.remove("cms-dragging");
        });
        row.addEventListener("dragover", (e) => {
          e.preventDefault();
          if (!dragEl || dragEl === row) return;
          const rect = row.getBoundingClientRect();
          const before = e.clientY - rect.top < rect.height / 2;
          row.parentNode.insertBefore(dragEl, before ? row : row.nextSibling);
        });
      });

      this.els.tbody.addEventListener("drop", (e) => e.preventDefault());
      this.els.tbody.addEventListener(
        "dragend",
        async () => {
          if (!dragEl) return;
          const ids = Array.from(this.els.tbody.querySelectorAll("tr")).map((r) => r.dataset.id);
          const items = ids.map((id, index) => ({ id, order: index + 1 }));
          try {
            await API.request(`${this.config.resource}/reorder`, { method: "PATCH", body: { items } });
            CMS.toast("Order updated.", "success");
            this.load();
          } catch (err) {
            CMS.toast(err.message, "error");
            this.load();
          }
          dragEl = null;
        },
        { once: true }
      );
    }

    renderPagination() {
      const { page, pages, total } = this.state;
      if (pages <= 1) {
        this.els.pagination.innerHTML = `<span class="cms-pagination-summary">${total} total</span>`;
        return;
      }
      let buttons = "";
      for (let p = 1; p <= pages; p++) {
        buttons += `<button type="button" class="cms-page-btn ${p === page ? "cms-active" : ""}" data-page="${p}">${p}</button>`;
      }
      this.els.pagination.innerHTML = `<span class="cms-pagination-summary">${total} total</span><div class="cms-page-buttons">${buttons}</div>`;
      this.els.pagination.querySelectorAll(".cms-page-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.state.page = Number(btn.dataset.page);
          this.load();
        });
      });
    }

    async openForm(item) {
      const isEdit = Boolean(item);
      const fields = this.config.formFields || [];
      let values = item ? { ...item } : this.config.defaultValues ? { ...this.config.defaultValues() } : {};
      if (isEdit && this.config.transformValuesForForm) {
        values = { ...values, ...this.config.transformValuesForForm(values) };
      }

      await this.refreshFormFieldOptions();

      const result = await CMS.formModal({
        title: isEdit ? `Edit ${this.config.singularName || this.config.title}` : `Add ${this.config.singularName || this.config.title}`,
        fields,
        values,
        submitText: isEdit ? "Save changes" : "Create",
      });
      if (!result) return;

      Object.keys(result).forEach((key) => {
        if (result[key] === undefined) delete result[key];
      });

      if (!isEdit && this.config.slugFrom && !result.slug) {
        result.slug = `${API.slugify(result[this.config.slugFrom])}-${Date.now().toString(36)}`;
      }

      const payload = this.config.transformBeforeSubmit ? this.config.transformBeforeSubmit(result, isEdit, item) : result;

      try {
        if (isEdit) {
          await API.request(`${this.config.resource}/${item.id}`, { method: "PATCH", body: payload });
          CMS.toast(`${this.config.singularName || "Item"} updated.`, "success");
        } else {
          await API.request(this.config.resource, { method: "POST", body: payload });
          CMS.toast(`${this.config.singularName || "Item"} created.`, "success");
        }
        this.load();
      } catch (err) {
        CMS.toast(err.message, "error");
      }
    }
  }

  /* ------------------------- Singleton Form --------------------------- */

  /** For single-row config resources (Settings, ContactInfo, SEO, About, SiteStatistic). */
  class SingletonForm {
    constructor(config) {
      this.config = config;
      this.root = typeof config.container === "string" ? document.querySelector(config.container) : config.container;
    }

    async init() {
      this.root.innerHTML = `<div class="cms-singleton-card"><div class="cms-singleton-body">Loading...</div></div>`;
      try {
        const res = await API.request(this.config.resource);
        this.data = res.data;
        this.renderForm();
      } catch (err) {
        this.root.querySelector(".cms-singleton-body").innerHTML = `Failed to load: ${API.escapeHtml(err.message)}`;
      }
    }

    renderForm() {
      const fields = this.config.formFields || [];
      this.root.innerHTML = `
        <form class="cms-singleton-card cms-modal-form">
          <div class="cms-singleton-body">
            ${fields.map((f) => renderField(f, this.data[f.name])).join("")}
          </div>
          <div class="cms-singleton-footer">
            <button type="submit" class="cms-btn cms-btn-primary">Save changes</button>
          </div>
        </form>
      `;

      const form = this.root.querySelector("form");
      form.querySelectorAll('input[data-image-field]').forEach((input) => {
        input.addEventListener("change", () => {
          if (!input.files || !input.files[0]) return;
          const wrapper = input.closest(".cms-image-field");
          const reader = new FileReader();
          reader.onload = () => {
            let img = wrapper.querySelector("img.cms-image-preview");
            if (!img) {
              img = document.createElement("img");
              img.className = "cms-image-preview";
              wrapper.prepend(img);
            }
            img.src = reader.result;
          };
          reader.readAsDataURL(input.files[0]);
        });
      });

      form.querySelectorAll("[data-image-remove]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const wrapper = btn.closest(".cms-image-field");
          wrapper.dataset.removed = "1";
          const img = wrapper.querySelector("img.cms-image-preview");
          if (img) img.remove();
          wrapper.querySelector("input[type=file]").value = "";
          wrapper.querySelector("input[data-image-value]").value = "";
          btn.remove();
        });
      });

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = "Saving...";
        try {
          const values = await collectFormValues(form, fields);
          Object.keys(values).forEach((key) => {
            if (values[key] === undefined) delete values[key];
          });
          const res = await API.request(this.config.resource, { method: "PUT", body: values });
          this.data = res.data;
          CMS.toast("Saved successfully.", "success");
        } catch (err) {
          CMS.toast(err.message, "error");
        } finally {
          btn.disabled = false;
          btn.textContent = "Save changes";
        }
      });
    }
  }

  window.CMS = { toast, confirm: confirmModal, formModal, openModal, closeModal, DataTable, SingletonForm };
})();
