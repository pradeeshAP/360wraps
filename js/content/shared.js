/**
 * Small set of DOM-wiring helpers shared by every per-page content loader
 * (js/content/home.js, about.js, vehicles.js, contact.js). Each one mutates
 * existing static elements IN PLACE (text/attribute updates only, never
 * replacing the node) so nothing here can break a motion script that
 * already bound a listener or ScrollTrigger to that exact element. Loaded
 * after js/api.js, before any individual page's content-loader script.
 */
(function () {
    "use strict";

    function toWaDigits(value) {
        return String(value || "").replace(/[^\d]/g, "");
    }

    var ICON_PLATFORM_MAP = {
        "fa-facebook-f": "FACEBOOK",
        "fa-instagram": "INSTAGRAM",
        "fa-youtube": "YOUTUBE",
        "fa-linkedin-in": "LINKEDIN",
        "fa-twitter": "TWITTER",
        "fa-tiktok": "TIKTOK",
        "fa-whatsapp": "WHATSAPP"
    };

    /**
     * Updates every <a><i class="fab fa-X"></i></a> inside `container`
     * whose icon maps to a platform with a live URL. Anchors whose
     * platform has no live row (still "#" in the seed data, e.g.
     * Instagram/Facebook/YouTube today) are left exactly as they are —
     * this never downgrades a real link to a placeholder, only ever
     * upgrades a placeholder to a real one.
     */
    function wireSocialIcons(container, socialMediaList) {
        if (!container || !socialMediaList || !socialMediaList.length) return;
        var byPlatform = {};
        socialMediaList.forEach(function (s) { byPlatform[s.platform] = s.url; });

        container.querySelectorAll("a").forEach(function (a) {
            var icon = a.querySelector("i");
            if (!icon) return;
            var iconClass = Object.keys(ICON_PLATFORM_MAP).filter(function (cls) {
                return icon.classList.contains(cls);
            })[0];
            var url = iconClass && byPlatform[ICON_PLATFORM_MAP[iconClass]];
            if (url) a.setAttribute("href", url);
        });
    }

    /**
     * Updates every .infoBox (sitewide pattern: <i class="fa-...">
     * + h3 + p) with live ContactInfo, any Google Maps iframe with the
     * live embed URL, and any a.whatsapp floating button's href.
     */
    function wireContactInfo(info) {
        if (!info) return;
        var FIELD_BY_ICON = {
            "fa-phone": info.phone,
            "fa-whatsapp": info.whatsapp,
            "fa-envelope": info.email,
            "fa-clock": info.workingHours,
            "fa-location-dot": info.address,
            "fa-map-marker-alt": info.address
        };

        document.querySelectorAll(".infoBox").forEach(function (box) {
            var icon = box.querySelector("i");
            var p = box.querySelector("p");
            if (!icon || !p) return;
            var iconClass = Object.keys(FIELD_BY_ICON).filter(function (cls) {
                return icon.classList.contains(cls);
            })[0];
            var value = iconClass && FIELD_BY_ICON[iconClass];
            if (!value) return;

            // Some pages wrap the phone/WhatsApp number in a tel:/wa.me
            // anchor — update the link target too instead of clobbering it
            // with plain text.
            var link = p.querySelector("a");
            if (link) {
                link.textContent = value;
                if (iconClass === "fa-phone") link.setAttribute("href", "tel:+" + toWaDigits(value));
                if (iconClass === "fa-whatsapp") link.setAttribute("href", "https://wa.me/" + toWaDigits(value));
            } else {
                p.textContent = value;
            }
        });

        if (info.mapEmbed) {
            document.querySelectorAll("iframe[src*='google.com/maps']").forEach(function (frame) {
                frame.setAttribute("src", info.mapEmbed);
            });
        }

        if (info.whatsapp) {
            var waLink = "https://wa.me/" + toWaDigits(info.whatsapp);
            document.querySelectorAll("a.whatsapp").forEach(function (a) { a.setAttribute("href", waLink); });
        }
    }

    /** Rebuilds the footer's "Services" <ul> (plain <li>text</li>, no markup) from live Service rows. */
    function wireFooterServices(services) {
        if (!services || !services.length) return;
        document.querySelectorAll(".footerColumn").forEach(function (col) {
            var heading = col.querySelector("h3");
            var ul = col.querySelector("ul");
            if (!heading || !ul || heading.textContent.trim() !== "Services") return;
            ul.innerHTML = services.map(function (s) {
                return "<li>" + window.SiteAPI.escapeHtml(s.name) + "</li>";
            }).join("");
        });
    }

    /** Toggles the `.dataLoading` shimmer affordance on a section while its fetch is in flight. */
    function withLoadingState(el, promise) {
        if (el) el.classList.add("dataLoading");
        return Promise.resolve(promise).finally(function () {
            if (el) el.classList.remove("dataLoading");
        });
    }

    /** Sets the footer's copyright line from live WebsiteSettings — business name + the current year, never hardcoded. */
    function wireFooterCopyright(websiteSettings) {
        var name = (websiteSettings && websiteSettings.siteName) || "360 Wraps Nagercoil";
        var year = new Date().getFullYear();
        document.querySelectorAll(".footerBottom p").forEach(function (p) {
            p.textContent = "© " + year + " " + name + ". All Rights Reserved.";
        });
    }

    /** N shimmering placeholder blocks, sized via inline style so callers don't need a bespoke CSS class per grid. */
    function skeletonBlocks(count, minHeight) {
        var html = "";
        for (var i = 0; i < count; i++) {
            html += '<div class="skeletonBlock" style="min-height:' + (minHeight || 220) + 'px"></div>';
        }
        return html;
    }

    /** A handful of shimmering text-line placeholders, for sections that render as stacked text rather than a card grid. */
    function skeletonLines(count) {
        var html = '<div class="skeletonBlock" style="min-height:auto;background:none;padding:4px 0">';
        for (var i = 0; i < count; i++) {
            html += '<div class="skeletonBlock skeletonBlockText"></div>';
        }
        return html + "</div>";
    }

    function sectionStateHtml(message, isError) {
        return (
            '<div class="sectionState' + (isError ? " sectionStateError" : "") + '">' +
            "<p>" + window.SiteAPI.escapeHtml(message) + "</p>" +
            (isError ? '<button type="button" class="cms-btn cms-btn-ghost sectionRetryBtn">Retry</button>' : "") +
            "</div>"
        );
    }

    /**
     * Generic loading -> success/empty/error state machine for one
     * container-rendered list section. `loadFn` must resolve to the
     * SiteAPI `{ data, error }` shape; `renderFn(data)` is only invoked
     * with a non-empty array. On error, renders a retry button that
     * re-runs the whole fetch+render cycle in place.
     */
    function renderSection(container, loadFn, renderFn, opts) {
        if (!container) return Promise.resolve();
        opts = opts || {};

        container.innerHTML = opts.skeleton || skeletonBlocks(3);
        container.classList.add("dataLoading");

        function attempt() {
            return loadFn().then(function (result) {
                container.classList.remove("dataLoading");
                var data = (result && result.data) || [];

                if (result && result.error) {
                    container.innerHTML = sectionStateHtml(opts.errorMessage || "Couldn't load this section.", true);
                    var retryBtn = container.querySelector(".sectionRetryBtn");
                    if (retryBtn) retryBtn.addEventListener("click", function () { attempt(); }, { once: true });
                    return null;
                }

                if (!data.length) {
                    container.innerHTML = sectionStateHtml(opts.emptyMessage || "Nothing to show here yet.", false);
                    return null;
                }

                renderFn(data);
                return data;
            });
        }

        return attempt();
    }

    /**
     * Variant of renderSection for sections that keep a fixed sibling
     * (a `.sectionTitle`) alongside the repeated rows — clears only
     * elements matching `rowSelector` (plus any skeleton/state markup
     * this function itself inserted) instead of replacing the whole
     * section, so the title is never touched.
     */
    function renderRows(section, rowSelector, loadFn, renderRowsFn, opts) {
        if (!section) return Promise.resolve();
        opts = opts || {};

        function clearRows() {
            section.querySelectorAll(rowSelector + ", .sectionState, .skeletonRowsWrap").forEach(function (el) { el.remove(); });
        }

        function showSkeleton() {
            clearRows();
            var wrap = document.createElement("div");
            wrap.className = "skeletonRowsWrap";
            wrap.innerHTML = opts.skeleton || skeletonBlocks(2, 260);
            section.appendChild(wrap);
        }

        function attempt() {
            showSkeleton();
            return loadFn().then(function (result) {
                clearRows();
                var data = (result && result.data) || [];

                if (result && result.error) {
                    section.insertAdjacentHTML("beforeend", sectionStateHtml(opts.errorMessage || "Couldn't load this section.", true));
                    var retryBtn = section.querySelector(".sectionRetryBtn");
                    if (retryBtn) retryBtn.addEventListener("click", function () { attempt(); }, { once: true });
                    return null;
                }

                if (!data.length) {
                    section.insertAdjacentHTML("beforeend", sectionStateHtml(opts.emptyMessage || "Nothing to show here yet.", false));
                    return null;
                }

                renderRowsFn(data);
                return data;
            });
        }

        return attempt();
    }

    window.SiteContent = {
        toWaDigits: toWaDigits,
        wireSocialIcons: wireSocialIcons,
        wireContactInfo: wireContactInfo,
        wireFooterServices: wireFooterServices,
        wireFooterCopyright: wireFooterCopyright,
        withLoadingState: withLoadingState,
        skeletonBlocks: skeletonBlocks,
        skeletonLines: skeletonLines,
        renderSection: renderSection,
        renderRows: renderRows
    };
})();
