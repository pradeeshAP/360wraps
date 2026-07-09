/**
 * gallery.html renderer — 100% API-driven, server-side combinable filtering
 * (type + brand + category, no client-side class toggling), infinite
 * scroll/pagination, and a skeleton -> success/empty/error(+retry)
 * lifecycle. Two entry modes:
 *   - Aggregated ("All Projects"): driven by js/motion/gallery-filter.js's
 *     Type/Brand/Category controls via window.GalleryView.setFilter().
 *   - Per-model deep link: bikes.html/cars.html set sessionStorage
 *     galleryModelId/galleryModelType before navigating here (see
 *     js/model-galleries.js); the filter bar is hidden in this mode.
 * Output contract per card is unchanged from the legacy version:
 * .galleryCard with data-type (lowercase) + optional data-before/data-after
 * (gallery-motion.js's before/after slider auto-wires onto those), and the
 * gallery:rendered CustomEvent gallery-filter.js/gallery-lightbox.js listen
 * for. gallery-lightbox.js needed no changes — :not(.filterHidden) is
 * always satisfied now that filtering happens server-side.
 */
(function () {
    "use strict";

    var gallery = document.getElementById("galleryGrid");
    if (!gallery || !window.SiteAPI) return;

    var api = window.SiteAPI;
    var content = window.SiteContent;
    var titleEl = document.getElementById("galleryTitle");
    var subtitleEl = document.getElementById("gallerySubtitle");
    var viewAllBtn = document.getElementById("viewAllGallery");
    var bannerEl = document.getElementById("galleryBrandBanner");
    var loadMoreWrap = document.getElementById("galleryLoadMoreWrap");
    var loadMoreBtn = document.getElementById("galleryLoadMoreBtn");

    var PAGE_SIZE = 24;

    var state = {
        type: "",
        bikeBrandId: "",
        carBrandId: "",
        page: 1,
        pages: 1,
        loading: false,
        modelId: "",
        modelType: "",
    };

    var revealObserver = null;
    var loadMoreObserver = null;

    function observeReveal(el) {
        if (!("IntersectionObserver" in window)) {
            el.classList.add("visible");
            return;
        }
        if (!revealObserver) {
            revealObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    var target = entry.target;
                    target.style.willChange = "transform, opacity, filter";
                    target.classList.add("visible");
                    target.addEventListener("transitionend", function clear() {
                        target.style.willChange = "";
                        target.removeEventListener("transitionend", clear);
                    });
                    revealObserver.unobserve(target);
                });
            }, { threshold: 0.1 });
        }
        revealObserver.observe(el);
    }

    function cardMarkup(item, staggerIndex) {
        var brand = item.bikeBrand || item.carBrand;
        var model = item.bikeModel || item.carModel;
        var fallbackAlt = [brand && brand.name, model && model.name].filter(Boolean).join(" ");
        var alt = api.escapeHtml(item.title || fallbackAlt || "Gallery project");
        var srcset = api.buildSrcset(item.afterImage);
        var beforeAttrs = item.beforeImage
            ? ' data-before="' + api.escapeHtml(item.beforeImage) + '" data-after="' + api.escapeHtml(item.afterImage) + '"'
            : "";

        return (
            '<div class="galleryCard reveal" data-type="' + api.escapeHtml((item.type || "").toLowerCase()) + '"' + beforeAttrs +
            ' style="transition-delay:' + Math.min((staggerIndex % 12) * 0.05, 0.4) + 's">' +
            '<img src="' + api.escapeHtml(item.afterImage) + '"' +
            (srcset ? ' srcset="' + api.escapeHtml(srcset) + '" sizes="(max-width: 600px) 100vw, (max-width: 1024px) 50vw, 33vw"' : "") +
            ' alt="' + alt + '" loading="lazy" decoding="async" onerror="this.closest(\'.galleryCard\').remove()">' +
            "</div>"
        );
    }

    function appendCards(items) {
        var temp = document.createElement("div");
        temp.innerHTML = items.map(cardMarkup).join("");
        var newCards = Array.prototype.slice.call(temp.children);
        var frag = document.createDocumentFragment();
        newCards.forEach(function (card) { frag.appendChild(card); });
        gallery.appendChild(frag);

        newCards.forEach(function (card) { observeReveal(card); });

        gallery.dispatchEvent(new CustomEvent("gallery:rendered"));
    }

    function renderState(message, isError, onRetry) {
        if (content) {
            gallery.innerHTML =
                '<div class="sectionState' + (isError ? " sectionStateError" : "") + '"><p>' + api.escapeHtml(message) + "</p>" +
                (isError ? '<button type="button" class="cms-btn cms-btn-ghost sectionRetryBtn">Retry</button>' : "") +
                "</div>";
            var btn = gallery.querySelector(".sectionRetryBtn");
            if (btn) btn.addEventListener("click", onRetry, { once: true });
        } else {
            gallery.innerHTML = "<p class='galleryEmpty'>" + api.escapeHtml(message) + "</p>";
        }
    }

    function buildParams(page) {
        var params = { page: page, limit: PAGE_SIZE };
        if (state.modelId) {
            params.type = state.modelType;
            if (state.modelType === "BIKE") params.bikeModelId = state.modelId;
            else params.carModelId = state.modelId;
            return params;
        }
        if (state.type) params.type = state.type;
        if (state.type === "BIKE" && state.bikeBrandId) params.bikeBrandId = state.bikeBrandId;
        if (state.type === "CAR" && state.carBrandId) params.carBrandId = state.carBrandId;
        return params;
    }

    function updateLoadMore() {
        var hasMore = state.page < state.pages;
        loadMoreWrap.style.display = hasMore ? "flex" : "none";
        loadMoreBtn.disabled = false;
        loadMoreBtn.textContent = "Load More";

        if (!hasMore) {
            if (loadMoreObserver) loadMoreObserver.disconnect();
            return;
        }
        if ("IntersectionObserver" in window) {
            if (!loadMoreObserver) {
                loadMoreObserver = new IntersectionObserver(function (entries) {
                    if (entries[0].isIntersecting && !state.loading && state.page < state.pages) {
                        loadPage(state.page + 1, true);
                    }
                }, { rootMargin: "200px" });
            }
            loadMoreObserver.disconnect();
            loadMoreObserver.observe(loadMoreWrap);
        }
    }

    async function loadPage(page, append) {
        if (state.loading) return;
        state.loading = true;

        if (!append) {
            gallery.innerHTML = content ? content.skeletonBlocks(8, 220) : "<p class='galleryEmpty'>Loading…</p>";
            loadMoreWrap.style.display = "none";
        } else {
            loadMoreBtn.disabled = true;
            loadMoreBtn.textContent = "Loading...";
        }

        var result = await api.galleryImages(buildParams(page));
        state.loading = false;

        if (result.error) {
            if (append) {
                loadMoreBtn.disabled = false;
                loadMoreBtn.textContent = "Retry loading more";
                console.warn("[gallery] failed to load page " + page + ":", result.error);
            } else {
                renderState("Couldn't load the gallery. " + result.error, true, function () { loadPage(page, false); });
            }
            return;
        }

        state.page = result.page;
        state.pages = result.pages;

        if (!append) {
            gallery.innerHTML = "";
            if (!result.data.length) {
                renderState("No images found for this selection yet.", false, function () { loadPage(1, false); });
                loadMoreWrap.style.display = "none";
                return;
            }
        } else if (!result.data.length) {
            updateLoadMore();
            return;
        }

        appendCards(result.data);
        updateLoadMore();
    }

    function resetToAggregatedView() {
        state.modelId = "";
        state.modelType = "";
        titleEl.textContent = "Our Gallery";
        subtitleEl.textContent = "Premium wraps, PPF and detailing projects";
        viewAllBtn.style.display = "none";
        bannerEl.style.display = "none";
        gallery.dataset.aggregated = "1";
        state.page = 1;
        loadPage(1, false);
    }

    if (viewAllBtn) {
        viewAllBtn.addEventListener("click", function (e) {
            e.preventDefault();
            resetToAggregatedView();
        });
    }

    if (loadMoreBtn) {
        loadMoreBtn.addEventListener("click", function () {
            if (!state.loading && state.page < state.pages) loadPage(state.page + 1, true);
        });
    }

    /**
     * Public surface for js/motion/gallery-filter.js, which owns building
     * and wiring the Type/Brand/Category controls but defers all actual
     * data fetching here. `patch` may set type/bikeBrandId/carBrandId/
     * categoryId/brandBanner (the last just toggles the banner image, no
     * server round-trip).
     */
    window.GalleryView = {
        setFilter: function (patch) {
            Object.keys(patch).forEach(function (key) {
                if (key === "brandBanner") {
                    if (patch.brandBanner) {
                        bannerEl.style.backgroundImage = "url('" + patch.brandBanner.replace(/'/g, "%27") + "')";
                        bannerEl.style.display = "block";
                    } else {
                        bannerEl.style.display = "none";
                    }
                    return;
                }
                state[key] = patch[key];
            });
            state.page = 1;
            loadPage(1, false);
        },
        isAggregated: function () {
            return !state.modelId;
        },
    };

    async function init() {
        var modelId = sessionStorage.getItem("galleryModelId");
        var modelType = sessionStorage.getItem("galleryModelType");
        var modelLabel = sessionStorage.getItem("galleryModelLabel");

        if (modelId && modelType) {
            state.modelId = modelId;
            state.modelType = modelType;
            titleEl.textContent = modelLabel || "Gallery";
            subtitleEl.textContent = modelType === "BIKE"
                ? "Motorcycle customization projects"
                : "Automotive protection & wrap projects";
            gallery.dataset.aggregated = "0";
            viewAllBtn.style.display = "inline-block";
            bannerEl.style.display = "none";
            sessionStorage.removeItem("galleryModelId");
            sessionStorage.removeItem("galleryModelType");
            sessionStorage.removeItem("galleryModelLabel");
        } else {
            gallery.dataset.aggregated = "1";
        }

        await loadPage(1, false);
    }

    init();
})();
