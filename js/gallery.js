const gallery = document.getElementById("galleryGrid");

if (gallery && window.MODEL_GALLERIES) {
    const titleEl = document.getElementById("galleryTitle");
    const subtitleEl = document.getElementById("gallerySubtitle");
    const modelId = sessionStorage.getItem("galleryModel");
    let images = [];
    let title = "Our Gallery";
    let subtitle = "Premium wraps, PPF and detailing projects";
    let isAggregated = false;

    if (modelId && MODEL_GALLERIES[modelId]) {
        const model = MODEL_GALLERIES[modelId];
        title = model.title;
        subtitle = model.type === "bike"
            ? "Motorcycle customization projects"
            : "Automotive protection & wrap projects";
        images = model.images.map(function (src) { return { src: src, type: model.type }; });
        sessionStorage.removeItem("galleryModel");
    } else {
        isAggregated = true;
        const seen = {};
        Object.values(MODEL_GALLERIES).forEach(function (model) {
            model.images.forEach(function (src) {
                if (seen[src]) return;
                seen[src] = true;
                images.push({ src: src, type: model.type });
            });
        });
    }

    if (titleEl) titleEl.textContent = title;
    if (subtitleEl) subtitleEl.textContent = subtitle;
    gallery.dataset.aggregated = isAggregated ? "1" : "0";

    const viewAllBtn = document.getElementById("viewAllGallery");
    if (viewAllBtn && modelId && MODEL_GALLERIES[modelId]) {
        viewAllBtn.style.display = "inline-block";
    }

    if (!images.length) {
        gallery.innerHTML = "<p class='galleryEmpty'>No images available for this model yet.</p>";
    } else {
        images.forEach(function (item, index) {
            const card = document.createElement("div");
            card.className = "galleryCard reveal";
            card.dataset.type = item.type;
            card.style.transitionDelay = Math.min(index * 0.05, 0.4) + "s";

            const img = document.createElement("img");
            img.src = item.src;
            img.alt = title + " project " + (index + 1);
            img.loading = index > 8 ? "lazy" : "eager";
            img.decoding = "async";
            img.onerror = function () { card.remove(); };

            card.appendChild(img);
            gallery.appendChild(card);
        });

        gallery.dispatchEvent(new CustomEvent("gallery:rendered"));

        if ("IntersectionObserver" in window) {
            const obs = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        const el = entry.target;
                        // Promote to its own GPU layer only right as it reveals —
                        // with 100+ cards on this page, promoting them all upfront
                        // is what was causing the scroll jank.
                        el.style.willChange = "transform, opacity, filter";
                        el.classList.add("visible");
                        el.addEventListener("transitionend", function clear() {
                            el.style.willChange = "";
                            el.removeEventListener("transitionend", clear);
                        });
                        obs.unobserve(el);
                    }
                });
            }, { threshold: 0.1 });
            gallery.querySelectorAll(".reveal").forEach(function (el) { obs.observe(el); });
        }
    }
}
