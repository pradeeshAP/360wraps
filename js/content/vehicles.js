/**
 * bikes.html / cars.html content loader — 100% API-driven. Detects which
 * page it's on by the hero section present. See js/content/home.js for the
 * general renderSection/renderRows approach.
 */
(function () {
    "use strict";

    var api = window.SiteAPI;
    var content = window.SiteContent;
    if (!api) return;

    var esc = api.escapeHtml;
    var isBikePage = !!document.querySelector(".bikeHero");
    var isCarPage = !!document.querySelector(".carHero");
    if (!isBikePage && !isCarPage) return;

    var VEHICLE_TYPE = isBikePage ? "BIKE" : "CAR";
    var GENERIC_PROJECT_BLURB = "Premium transformation completed with precision installation and meticulous attention to detail.";

    function renderBrands(brands) {
        var grid = document.querySelector(".brandGrid");
        if (!grid) return;

        grid.innerHTML = brands.map(function (brand) {
            var models = (brand.models || []).filter(function (m) { return m.status === "PUBLISHED"; });
            var links = models.map(function (m) {
                return '<a href="#" class="modelGalleryLink" data-model-id="' + esc(m.id) + '" data-model-label="' + esc(brand.name + " " + m.name) + '">' + esc(m.name) + "</a>";
            }).join("");
            var bg = brand.banner || brand.logo || "";

            return (
                '<div class="brandCard3D" data-tilt data-tilt-max="6">' +
                '<span class="tiltGlow"></span>' +
                (bg ? '<div class="brandCardBg" style="background-image:url(\'' + esc(bg) + '\')"></div>' : '<div class="brandCardBg"></div>') +
                '<div class="brandCardOverlay"></div>' +
                '<div class="brandCardContent">' +
                '<h3>' + esc(brand.name.toUpperCase()) + '</h3>' +
                '<div class="brandCardLine"></div>' +
                '</div>' +
                '<div class="brandModelsOverlay">' + links + "</div>" +
                "</div>"
            );
        }).join("");

        grid.querySelectorAll(".modelGalleryLink").forEach(function (a) {
            a.addEventListener("click", function (e) {
                e.preventDefault();
                openModelGallery(a.dataset.modelId, VEHICLE_TYPE, a.dataset.modelLabel);
            });
        });
    }

    function renderFeaturedProjects(images) {
        var section = document.querySelector(".featuredProjects");
        if (!section) return;
        var rows = images.slice(0, 3);
        var markup = rows.map(function (img, i) {
            var parts = (img.title || "").split(/\s+—\s+/);
            var eyebrow = parts.length >= 2 ? parts[0] : "";
            var title = parts.length >= 2 ? parts.slice(1).join(" — ") : (img.title || "Featured Build");
            var modelId = img.bikeModelId || img.carModelId || "";

            return (
                '<div class="projectRow' + (i % 2 === 1 ? " reverse" : "") + '">' +
                '<div class="projectImage" data-speed="0.14"><img src="' + esc(img.afterImage) + '" alt="' + esc(img.title || "Featured build") + '" loading="lazy" decoding="async"></div>' +
                '<div class="projectContent" data-speed="-0.06">' +
                (eyebrow ? "<span>" + esc(eyebrow) + "</span>" : "") +
                "<h2>" + esc(title) + "</h2>" +
                "<p>" + esc(GENERIC_PROJECT_BLURB) + "</p>" +
                (modelId
                    ? '<a href="#" class="modelGalleryLink" data-model-id="' + esc(modelId) + '" data-model-label="' + esc(img.title || "") + '">View Gallery →</a>'
                    : '<a href="gallery.html">View Gallery →</a>') +
                "</div></div>"
            );
        }).join("");
        section.insertAdjacentHTML("beforeend", markup);

        section.querySelectorAll(".modelGalleryLink").forEach(function (a) {
            a.addEventListener("click", function (e) {
                e.preventDefault();
                openModelGallery(a.dataset.modelId, VEHICLE_TYPE, a.dataset.modelLabel);
            });
        });
    }

    function renderStatistics(stats) {
        if (!stats || stats.vehiclesProtected === undefined) return;
        var statEl = document.querySelector(".whyLeft h1[data-count]");
        if (!statEl) return;
        statEl.dataset.count = stats.vehiclesProtected;
        statEl.textContent = Number(stats.vehiclesProtected).toLocaleString("en-IN") + (statEl.dataset.suffix || "+");
    }

    function refreshMotion() {
        window.MOTION && window.MOTION.refreshTilt && window.MOTION.refreshTilt();
        window.MOTION && window.MOTION.refreshParallax && window.MOTION.refreshParallax();
        window.MOTION && window.MOTION.refreshReveal && window.MOTION.refreshReveal();
    }

    async function applyHeroImage() {
        try {
            var page = isBikePage ? "bike" : "car";
            var result = await api.pageHero(page);
            var img = result && result.data && result.data.image;
            if (!img) return;
            var hero = document.querySelector(isBikePage ? ".bikeHero" : ".carHero");
            if (hero) {
                hero.style.backgroundImage =
                    "linear-gradient(rgba(0,0,0,0.65),rgba(0,0,0,0.65)), url(" + JSON.stringify(img) + ")";
            }
        } catch (e) { /* non-critical — CSS fallback stays */ }
    }

    async function init() {
        var statsResult = await api.siteStatistics();
        renderStatistics(statsResult.data);

        applyHeroImage();

        await Promise.all([
            content.renderSection(document.querySelector(".brandGrid"), isBikePage ? api.bikeBrands : api.carBrands, renderBrands, { emptyMessage: "No brands published yet." }),
            content.renderRows(
                document.querySelector(".featuredProjects"),
                ".projectRow",
                function () { return api.galleryImages({ isFeatured: true, type: VEHICLE_TYPE, limit: 3 }); },
                renderFeaturedProjects,
                { emptyMessage: "No featured builds yet." }
            )
        ]);

        var chrome = await Promise.all([api.services(), api.socialMedia(), api.websiteSettings()]);
        content.wireFooterServices(chrome[0].data);
        if (chrome[1].data.length) content.wireSocialIcons(document.querySelector(".footerSocial"), chrome[1].data);
        content.wireFooterCopyright(chrome[2].data);

        refreshMotion();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
