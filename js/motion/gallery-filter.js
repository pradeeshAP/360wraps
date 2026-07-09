/**
 * Gallery filter bar — Type pills (All/Bikes/Cars) + Brand select (cascading
 * on Type). Every change calls window.GalleryView.setFilter(...).
 */
(function () {
    "use strict";
    var grid = document.getElementById("galleryGrid");
    var bar = document.getElementById("galleryFilters");
    if (!grid || !bar || !window.SiteAPI || !window.GalleryView) return;

    var api = window.SiteAPI;
    var TYPES = [
        { key: "", label: "All Projects" },
        { key: "BIKE", label: "Bikes" },
        { key: "CAR", label: "Cars" }
    ];

    var brandsByType = { BIKE: [], CAR: [] };
    var built = false;
    var activeType = "";

    async function loadBrands() {
        var results = await Promise.all([api.bikeBrands(), api.carBrands()]);
        brandsByType.BIKE = results[0].data || [];
        brandsByType.CAR = results[1].data || [];
    }

    function refreshBrandSelect(brandSelect, type) {
        var brands = brandsByType[type] || [];
        brandSelect.innerHTML = '<option value="">All Brands</option>' +
            brands.map(function (b) { return '<option value="' + b.id + '">' + api.escapeHtml(b.name) + "</option>"; }).join("");
        brandSelect.disabled = !type;
    }

    function findBrand(id) {
        return brandsByType.BIKE.concat(brandsByType.CAR).filter(function (b) { return b.id === id; })[0];
    }

    function buildPills(container) {
        TYPES.forEach(function (t, i) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "filterPill" + (i === 0 ? " active" : "");
            btn.textContent = t.label;
            btn.dataset.type = t.key;
            container.appendChild(btn);
        });
    }

    function buildBar() {
        bar.innerHTML = "";

        var pillsWrap = document.createElement("div");
        pillsWrap.className = "galleryFilterPills";
        buildPills(pillsWrap);
        bar.appendChild(pillsWrap);

        var brandSelect = document.createElement("select");
        brandSelect.className = "galleryFilterSelect";
        brandSelect.setAttribute("aria-label", "Filter by brand");
        refreshBrandSelect(brandSelect, "");
        bar.appendChild(brandSelect);

        pillsWrap.querySelectorAll(".filterPill").forEach(function (btn) {
            btn.addEventListener("click", function () {
                pillsWrap.querySelectorAll(".filterPill").forEach(function (p) { p.classList.remove("active"); });
                btn.classList.add("active");
                activeType = btn.dataset.type;
                refreshBrandSelect(brandSelect, activeType);
                brandSelect.value = "";
                window.GalleryView.setFilter({
                    type: activeType,
                    bikeBrandId: "",
                    carBrandId: "",
                    brandBanner: null,
                });
            });
        });

        brandSelect.addEventListener("change", function () {
            var brand = findBrand(brandSelect.value);
            var patch = { bikeBrandId: "", carBrandId: "", brandBanner: brand ? brand.banner : null };
            if (brandSelect.value && activeType === "BIKE") patch.bikeBrandId = brandSelect.value;
            if (brandSelect.value && activeType === "CAR") patch.carBrandId = brandSelect.value;
            window.GalleryView.setFilter(patch);
        });

        bar.setAttribute("aria-hidden", "false");
        bar.style.display = "flex";
    }

    function init() {
        if (!window.GalleryView.isAggregated() || !grid.children.length) {
            bar.style.display = "none";
            return;
        }
        if (built) {
            bar.style.display = "flex";
            return;
        }
        built = true;
        loadBrands().then(buildBar).catch(function () {
            bar.style.display = "none";
        });
    }

    grid.addEventListener("gallery:rendered", init);
    init();
})();
