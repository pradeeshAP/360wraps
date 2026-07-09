document.addEventListener("DOMContentLoaded", () => {
  const galleryRoot = document.getElementById("galleryRoot");
  if (!galleryRoot) return;

  // Cached once and reused by every cascading Brand/Model select (in both
  // the per-row edit form and the bulk-upload modal) — avoids refetching the
  // full brand+model tree on every dropdown interaction.
  let brandData = { BIKE: [], CAR: [] };

  async function loadBrandData() {
    const [bikes, cars] = await Promise.all([
      API.request("/bike-brands?limit=100"),
      API.request("/car-brands?limit=100"),
    ]);
    brandData.BIKE = bikes.data;
    brandData.CAR = cars.data;
  }

  function brandsForType(type) {
    return (brandData[type] || []).map((b) => ({ value: b.id, label: b.name }));
  }

  function modelsForBrand(brandId) {
    const brand = [...brandData.BIKE, ...brandData.CAR].find((b) => b.id === brandId);
    return brand ? (brand.models || []).map((m) => ({ value: m.id, label: m.name })) : [];
  }

  const galleryTable = new CMS.DataTable({
    container: galleryRoot,
    resource: "/gallery-images",
    title: "Gallery Images",
    singularName: "Image",
    hasStatus: true,
    softDelete: true,
    reorderable: true,
    bulkDeletable: true,
    sortableFields: ["order", "createdAt"],
    defaultSort: { sortBy: "order", sortOrder: "asc" },
    filters: [
      { key: "type", label: "Type", options: [{ value: "BIKE", label: "Bike" }, { value: "CAR", label: "Car" }] },
    ],
    columns: [
      {
        key: "afterImage",
        label: "",
        render: (item) => `<img src="${API.escapeHtml(item.afterImage)}" class="cms-table-thumb" alt="">`,
      },
      { key: "title", label: "Title" },
      {
        key: "brand",
        label: "Brand / Model",
        render: (item) => {
          const brand = item.bikeBrand || item.carBrand;
          const model = item.bikeModel || item.carModel;
          return API.escapeHtml([brand && brand.name, model && model.name].filter(Boolean).join(" ") || "—");
        },
      },
      { key: "type", label: "Type" },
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
      { name: "title", label: "Title", type: "text", required: true, placeholder: "e.g. Yamaha R15 — Satin Black Wrap" },
      { name: "description", label: "Description", type: "textarea", placeholder: "Optional project notes shown in the lightbox" },
      { name: "afterImage", label: "After Image", type: "image", required: true, folder: "gallery" },
      { name: "beforeImage", label: "Before Image (optional)", type: "image", folder: "gallery" },
      { name: "type", label: "Vehicle Type", type: "select", required: true, options: [{ value: "BIKE", label: "Bike" }, { value: "CAR", label: "Car" }] },
      { name: "brandId", label: "Brand", type: "select", dependsOn: "type", loadOptions: (type) => brandsForType(type) },
      { name: "modelId", label: "Model", type: "select", dependsOn: "brandId", loadOptions: (brandId) => modelsForBrand(brandId) },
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
    defaultValues: () => ({ status: "PUBLISHED", type: "BIKE" }),
    transformValuesForForm: (item) => ({
      brandId: item.bikeBrandId || item.carBrandId || "",
      modelId: item.bikeModelId || item.carModelId || "",
    }),
    transformBeforeSubmit: (result) => {
      const { brandId, modelId, ...rest } = result;
      const payload = { ...rest };
      if (rest.type === "CAR") {
        payload.carBrandId = brandId || null;
        payload.carModelId = modelId || null;
        payload.bikeBrandId = null;
        payload.bikeModelId = null;
      } else {
        payload.bikeBrandId = brandId || null;
        payload.bikeModelId = modelId || null;
        payload.carBrandId = null;
        payload.carModelId = null;
      }
      return payload;
    },
  });

  /* ------------------------- Bulk Upload modal ------------------------- */

  function bulkUploadModalHtml() {
    return `
      <form class="cms-modal-form">
        <div class="cms-modal-header"><h3>Bulk Upload Gallery Images</h3></div>
        <div class="cms-modal-body cms-modal-body-scroll">
          <div class="formGroup cms-form-group">
            <label for="bulkImagesInput">Images *</label>
            <input type="file" id="bulkImagesInput" name="images" accept="image/*" multiple required>
          </div>
          <div class="formGroup cms-form-group">
            <label for="bulkTitlePrefix">Title prefix</label>
            <input type="text" id="bulkTitlePrefix" name="titlePrefix" placeholder="e.g. Yamaha R15 Wrap">
          </div>
          <div class="formGroup cms-form-group">
            <label for="bulkType">Vehicle Type *</label>
            <select id="bulkType" name="type" required>
              <option value="BIKE">Bike</option>
              <option value="CAR">Car</option>
            </select>
          </div>
          <div class="formGroup cms-form-group">
            <label for="bulkBrand">Brand</label>
            <select id="bulkBrand" name="brandId"><option value="">— None —</option></select>
          </div>
          <div class="formGroup cms-form-group">
            <label for="bulkModel">Model</label>
            <select id="bulkModel" name="modelId"><option value="">— None —</option></select>
          </div>
          <div class="formGroup cms-form-group cms-checkbox-group">
            <label class="cms-checkbox-label"><input type="checkbox" id="bulkFeatured" name="isFeatured"> Mark as featured</label>
          </div>
          <div class="formGroup cms-form-group">
            <label for="bulkStatus">Status</label>
            <select id="bulkStatus" name="status">
              <option value="PUBLISHED" selected>Published</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
          <p class="cms-bulk-progress" style="display:none"></p>
        </div>
        <div class="cms-modal-footer">
          <button type="button" class="cms-btn cms-btn-ghost" data-act="cancel">Cancel</button>
          <button type="submit" class="cms-btn cms-btn-primary" data-act="submit">Upload</button>
        </div>
      </form>
    `;
  }

  async function openBulkUploadModal() {
    const modal = CMS.openModal(bulkUploadModalHtml());

    const typeEl = modal.querySelector("#bulkType");
    const brandEl = modal.querySelector("#bulkBrand");
    const modelEl = modal.querySelector("#bulkModel");

    function refreshBrandOptions() {
      brandEl.innerHTML = `<option value="">— None —</option>` + brandsForType(typeEl.value).map((o) => `<option value="${o.value}">${API.escapeHtml(o.label)}</option>`).join("");
      modelEl.innerHTML = `<option value="">— None —</option>`;
    }
    typeEl.addEventListener("change", refreshBrandOptions);
    brandEl.addEventListener("change", () => {
      modelEl.innerHTML = `<option value="">— None —</option>` + modelsForBrand(brandEl.value).map((o) => `<option value="${o.value}">${API.escapeHtml(o.label)}</option>`).join("");
    });
    refreshBrandOptions();

    modal.querySelector('[data-act="cancel"]').addEventListener("click", () => CMS.closeModal());

    modal.querySelector("form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const filesInput = modal.querySelector("#bulkImagesInput");
      const files = filesInput.files;
      if (!files || !files.length) return;

      const submitBtn = modal.querySelector('[data-act="submit"]');
      const progress = modal.querySelector(".cms-bulk-progress");
      submitBtn.disabled = true;
      submitBtn.textContent = "Uploading...";
      progress.style.display = "block";
      progress.textContent = `Uploading ${files.length} image(s)...`;

      const form = new FormData();
      for (const file of files) form.append("images", file);
      form.append("type", typeEl.value);
      if (brandEl.value) form.append(typeEl.value === "CAR" ? "carBrandId" : "bikeBrandId", brandEl.value);
      if (modelEl.value) form.append(typeEl.value === "CAR" ? "carModelId" : "bikeModelId", modelEl.value);
      if (modal.querySelector("#bulkFeatured").checked) form.append("isFeatured", "true");
      form.append("status", modal.querySelector("#bulkStatus").value);
      const titlePrefix = modal.querySelector("#bulkTitlePrefix").value.trim();
      if (titlePrefix) form.append("titlePrefix", titlePrefix);

      try {
        const res = await API.request("/gallery-images/bulk-upload", { method: "POST", form });
        CMS.toast(res.message || `${res.data.length} image(s) uploaded.`, res.failed && res.failed.length ? "error" : "success");
        CMS.closeModal();
        galleryTable.load();
      } catch (err) {
        progress.textContent = "";
        CMS.toast(err.message, "error");
        submitBtn.disabled = false;
        submitBtn.textContent = "Upload";
      }
    });
  }

  const bulkUploadBtn = document.getElementById("bulkUploadGalleryBtn");
  if (bulkUploadBtn) bulkUploadBtn.addEventListener("click", openBulkUploadModal);

  loadBrandData().then(() => galleryTable.init());
});
