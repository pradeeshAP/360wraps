/**
 * Gallery category filter — only shown on the aggregated "All Projects" view
 * (gallery.html with no model selected). Filters by data-type set in gallery.js.
 */
(function () {
    "use strict";
    var grid = document.getElementById("galleryGrid");
    var bar = document.getElementById("galleryFilters");
    if (!grid || !bar) return;

    var FILTERS = [
        { key: "all", label: "All Projects" },
        { key: "bike", label: "Bikes" },
        { key: "car", label: "Cars" }
    ];

    function applyFilter(key) {
        grid.querySelectorAll(".galleryCard").forEach(function (card) {
            var match = key === "all" || card.dataset.type === key;
            card.classList.toggle("filterHidden", !match);
        });
    }

    function buildPills() {
        bar.innerHTML = "";
        FILTERS.forEach(function (f, i) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "filterPill" + (i === 0 ? " active" : "");
            btn.textContent = f.label;
            btn.dataset.filter = f.key;
            btn.addEventListener("click", function () {
                bar.querySelectorAll(".filterPill").forEach(function (p) { p.classList.remove("active"); });
                btn.classList.add("active");
                applyFilter(f.key);
            });
            bar.appendChild(btn);
        });
        bar.setAttribute("aria-hidden", "false");
        bar.style.display = "flex";
    }

    function init() {
        if (grid.dataset.aggregated === "1" && grid.children.length) {
            buildPills();
        } else {
            bar.style.display = "none";
        }
    }

    grid.addEventListener("gallery:rendered", init);
    init();
})();
