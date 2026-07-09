/**
 * about.html content loader — 100% API-driven. See js/content/home.js for
 * the general renderSection/renderRows approach. aboutCta has no backend
 * model and stays static (fixed brand CTA copy, not business content).
 */
(function () {
    "use strict";

    var api = window.SiteAPI;
    var content = window.SiteContent;
    if (!api) return;

    var esc = api.escapeHtml;

    function renderAboutContent(about) {
        if (!about) return;
        var h1 = document.querySelector(".aboutHero h1");
        var sub = document.querySelector(".aboutHero p");
        if (h1 && about.heading) h1.textContent = about.heading;
        if (sub && about.subheading) sub.textContent = about.subheading;

        // missionText/visionText are seeded as one combined intro blob and a
        // values-section summary respectively — neither maps 1:1 onto this
        // page's two existing paragraphs without either duplicating or
        // contradicting the aboutValues section below, so those two
        // paragraphs are left as static narrative copy; only the clean
        // single-field mappings (heading/subheading/image) are wired here.
        var img = document.querySelector(".aboutPortrait img");
        if (img && about.image) img.setAttribute("src", about.image);
    }

    function renderStat(card, value, suffix) {
        if (!card || value === undefined || value === null) return;
        var h3 = card.querySelector("h3[data-count]");
        if (!h3) return;
        h3.dataset.count = value;
        h3.textContent = Number(value).toLocaleString("en-IN") + (suffix !== undefined ? suffix : (h3.dataset.suffix || ""));
    }

    function renderStatistics(stats) {
        if (!stats) return;
        var cards = document.querySelectorAll(".aboutStats .valueCard");
        renderStat(cards[0], stats.vehiclesProtected, "+");
        renderStat(cards[1], stats.yearsExperience, "");
    }

    function renderTeam(founder) {
        var card = document.querySelector(".aboutTeam .teamCard");
        if (!card || !founder) return;

        var img = card.querySelector(".teamPortrait img");
        if (img && founder.image) {
            img.setAttribute("src", founder.image);
            img.setAttribute("alt", founder.name + ", Founder of 360 Wraps");
        }

        var nameEl = card.querySelector(".founderName");
        if (nameEl && founder.name) {
            var underline = nameEl.querySelector(".signatureUnderline");
            nameEl.textContent = founder.name;
            if (underline) nameEl.appendChild(underline);
        }

        var titleEl = card.querySelector(".founderName + span");
        if (titleEl && founder.title) titleEl.textContent = founder.title;

        var bioEl = card.querySelector("p");
        if (bioEl && founder.bio) {
            var marker = "With a deep passion";
            var idx = founder.bio.indexOf(marker);
            bioEl.textContent = idx >= 0 ? founder.bio.slice(idx) : founder.bio;
        }

        var byIcon = { "fa-facebook-f": founder.facebook, "fa-instagram": founder.instagram, "fa-youtube": founder.youtube };
        card.querySelectorAll(".socialIcons a").forEach(function (a) {
            var icon = a.querySelector("i");
            if (!icon) return;
            var cls = Object.keys(byIcon).filter(function (c) { return icon.classList.contains(c); })[0];
            var url = cls && byIcon[cls];
            if (url) a.setAttribute("href", url);
        });
    }

    function renderValues(values) {
        var grid = document.querySelector(".valuesGrid");
        if (!grid) return;
        grid.innerHTML = values.map(function (v, i) {
            return (
                '<div class="valueCard reveal reveal-up"' + (i ? ' data-delay="' + Math.min(i * 0.1, 0.3) + 's"' : "") + ' data-tilt data-tilt-max="8">' +
                '<span class="tiltGlow"></span>' +
                '<i class="' + esc(v.icon) + '"></i>' +
                "<h3>" + esc(v.title) + "</h3>" +
                "<p>" + esc(v.description) + "</p>" +
                "</div>"
            );
        }).join("");
    }

    function renderTimeline(items) {
        var timeline = document.querySelector(".timeline");
        if (!timeline) return;
        var markup = items.map(function (t, i) {
            return (
                '<div class="timelineItem reveal reveal-' + (i % 2 === 0 ? "left" : "right") + '">' +
                "<span>" + esc(t.year) + "</span>" +
                "<h3>" + esc(t.title) + "</h3>" +
                "<p>" + esc(t.description) + "</p>" +
                "</div>"
            );
        }).join("");
        timeline.insertAdjacentHTML("beforeend", markup);
        // The timeline-progress ScrollTrigger (js/motion/about-motion.js)
        // is created once at page load against .timeline's bounding box —
        // recalculate it now in case the live item count changed the
        // section's height from what was measured pre-fetch.
        window.ScrollTrigger && window.ScrollTrigger.refresh();
    }

    function refreshMotion() {
        window.MOTION && window.MOTION.refreshTilt && window.MOTION.refreshTilt();
        window.MOTION && window.MOTION.refreshParallax && window.MOTION.refreshParallax();
        window.MOTION && window.MOTION.refreshReveal && window.MOTION.refreshReveal();
    }

    async function applyHeroImage() {
        try {
            var result = await api.pageHero("about");
            var img = result && result.data && result.data.image;
            if (!img) return;
            var hero = document.querySelector(".aboutHero");
            if (hero) {
                hero.style.backgroundImage =
                    "linear-gradient(rgba(0,0,0,0.55),rgba(0,0,0,0.55)), url(" + JSON.stringify(img) + ")";
                hero.style.backgroundSize = "cover";
                hero.style.backgroundPosition = "center";
            }
        } catch (e) { /* non-critical — CSS fallback stays */ }
    }

    async function init() {
        applyHeroImage();
        var singletons = await Promise.all([api.aboutContent(), api.siteStatistics(), api.founder()]);
        renderAboutContent(singletons[0].data);
        renderStatistics(singletons[1].data);
        renderTeam(singletons[2].data);

        await Promise.all([
            content.renderSection(document.querySelector(".valuesGrid"), api.aboutValues, renderValues, { emptyMessage: "Coming soon." }),
            content.renderRows(document.querySelector(".timeline"), ".timelineItem", api.timelineItems, renderTimeline, { emptyMessage: "Coming soon." })
        ]);

        var chrome = await Promise.all([api.contactInfo(), api.socialMedia(), api.services(), api.websiteSettings()]);
        if (chrome[0].data) content.wireContactInfo(chrome[0].data);
        if (chrome[1].data.length) content.wireSocialIcons(document.querySelector(".footerSocial"), chrome[1].data);
        content.wireFooterServices(chrome[2].data);
        content.wireFooterCopyright(chrome[3].data);

        refreshMotion();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
