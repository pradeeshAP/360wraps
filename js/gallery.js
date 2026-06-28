const gallery = document.getElementById("galleryGrid");

if (gallery && window.MODEL_GALLERIES) {
    const titleEl = document.getElementById("galleryTitle");
    const subtitleEl = document.getElementById("gallerySubtitle");
    const modelId = sessionStorage.getItem("galleryModel");
    let images = [];
    let title = "Our Gallery";
    let subtitle = "Premium wraps, PPF and detailing projects";

    if (modelId && MODEL_GALLERIES[modelId]) {
        const model = MODEL_GALLERIES[modelId];
        title = model.title;
        subtitle = model.type === "bike"
            ? "Motorcycle customization projects"
            : "Automotive protection & wrap projects";
        images = model.images.slice();
        sessionStorage.removeItem("galleryModel");
    } else {
        Object.values(MODEL_GALLERIES).forEach(function (model) {
            images.push.apply(images, model.images);
        });
        images = images.filter(function (src, index, arr) {
            return arr.indexOf(src) === index;
        });
    }

    if (titleEl) titleEl.textContent = title;
    if (subtitleEl) subtitleEl.textContent = subtitle;

    const viewAllBtn = document.getElementById("viewAllGallery");
    if (viewAllBtn && modelId && MODEL_GALLERIES[modelId]) {
        viewAllBtn.style.display = "inline-block";
    }

    if (!images.length) {
        gallery.innerHTML = "<p class='galleryEmpty'>No images available for this model yet.</p>";
    } else {
        images.forEach(function (src, index) {
            const card = document.createElement("div");
            card.className = "galleryCard reveal";
            card.style.transitionDelay = Math.min(index * 0.05, 0.4) + "s";

            const img = document.createElement("img");
            img.src = src;
            img.alt = title + " project " + (index + 1);
            img.loading = index > 8 ? "lazy" : "eager";
            img.onerror = function () { card.remove(); };

            card.appendChild(img);
            gallery.appendChild(card);
        });

        if ("IntersectionObserver" in window) {
            const obs = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });
            gallery.querySelectorAll(".reveal").forEach(function (el) { obs.observe(el); });
        }
    }
}
