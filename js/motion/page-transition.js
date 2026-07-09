/**
 * Sitewide page-exit transition — intercepts clicks on internal page links
 * (nav, footer, CTAs) and plays a brief two-panel wipe before navigating,
 * so moving between pages feels like one continuous cinematic motion
 * instead of a hard cut. The arriving page's own .loader (loader.js) picks
 * up the cover from there, so the screen is never left blank.
 */
(function () {
    "use strict";

    var reduced = !!(window.MOTION && window.MOTION.reducedMotion);
    if (reduced) return;

    var overlay = null;
    var navigating = false;

    function buildOverlay() {
        if (overlay) return overlay;
        overlay = document.createElement("div");
        overlay.className = "pageTransition";
        overlay.setAttribute("aria-hidden", "true");
        overlay.innerHTML =
            '<div class="pageTransitionPanel pageTransitionPanelLeft"></div>' +
            '<div class="pageTransitionPanel pageTransitionPanelRight"></div>' +
            '<div class="pageTransitionSeam"></div>';
        document.body.appendChild(overlay);

        // GSAP needs to own xPercent from the start (the CSS translateX(%)
        // rules are just a no-JS rest-state fallback) — otherwise its first
        // tween reads the computed matrix as a pixel offset, not a percent,
        // and animating xPercent to 0 from an unset default would snap the
        // panel straight to center instead of sliding in.
        gsap.set(overlay.querySelector(".pageTransitionPanelLeft"), { xPercent: -100 });
        gsap.set(overlay.querySelector(".pageTransitionPanelRight"), { xPercent: 100 });

        return overlay;
    }

    function isInternalNavigableLink(link) {
        if (!link || !link.getAttribute) return false;
        var href = link.getAttribute("href");
        if (!href || href.charAt(0) === "#") return false;
        if (href.indexOf("mailto:") === 0 || href.indexOf("tel:") === 0 || href.indexOf("javascript:") === 0) return false;
        if (link.target && link.target !== "" && link.target !== "_self") return false;
        if (link.hasAttribute("download")) return false;
        if (link.dataset.noTransition !== undefined) return false;

        var url;
        try {
            url = new URL(link.href, window.location.href);
        } catch (err) {
            return false;
        }
        if (url.origin !== window.location.origin) return false;
        if (url.pathname === window.location.pathname && url.search === window.location.search) return false;

        return url.href;
    }

    document.addEventListener("click", function (e) {
        if (navigating) return;
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

        var link = e.target.closest && e.target.closest("a[href]");
        var destination = isInternalNavigableLink(link);
        if (!destination) return;
        if (!window.gsap) return; // no GSAP, no animation — let the browser navigate natively

        e.preventDefault();
        navigating = true;

        var el = buildOverlay();
        var left = el.querySelector(".pageTransitionPanelLeft");
        var right = el.querySelector(".pageTransitionPanelRight");
        var seam = el.querySelector(".pageTransitionSeam");

        el.classList.add("active");
        gsap.set(seam, { scaleY: 0, opacity: 1 });

        var tl = gsap.timeline({
            onComplete: function () {
                window.location.href = destination;
            }
        });
        tl.to(left, { xPercent: 0, duration: 0.45, ease: "power3.inOut" }, 0)
            .to(right, { xPercent: 0, duration: 0.45, ease: "power3.inOut" }, 0)
            .to(seam, { scaleY: 1, duration: 0.22, ease: "power2.out" }, 0.1)
            .to(seam, { opacity: 0, duration: 0.15, ease: "power1.in" }, 0.32);
    });

    // If the page is restored from bfcache (back/forward), make sure a
    // stale overlay from a previous in-page transition isn't left covering
    // the screen.
    window.addEventListener("pageshow", function (e) {
        if (e.persisted && overlay) {
            overlay.classList.remove("active");
            navigating = false;
        }
    });
})();
