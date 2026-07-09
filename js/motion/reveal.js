/**
 * Scroll-driven reveal system — GSAP ScrollTrigger when available,
 * IntersectionObserver fallback otherwise. Replaces js/animation.js.
 */
(function () {
    "use strict";

    var REVEAL_SELECTORS = [
        ".founderLeft", ".founderRight", ".serviceCard3D", ".packageCard", ".projectRow",
        ".whyLeft", ".whyItem", ".testimonialSection .sectionTitle", ".blogContainer > *",
        ".faqLeft", ".faqItem", ".contactLeft", ".contactRight", ".brandCard3D", ".feature",
        ".introSection", ".sectionHeading", ".aboutBlock", ".aboutImage", ".valueCard",
        ".teamCard", ".timelineItem", ".aboutCta"
    ];
    var SELECTOR = REVEAL_SELECTORS.join(",");

    function applyClasses() {
        var variants = ["reveal-up", "reveal-left", "reveal-right", "reveal-scale"];
        document.querySelectorAll(SELECTOR).forEach(function (el, index) {
            if (el.classList.contains("reveal")) return;
            var variant = el.dataset.reveal || variants[index % variants.length];
            el.classList.add("reveal", variant);
            if (el.dataset.delay) el.style.transitionDelay = el.dataset.delay;
        });
    }

    function initWithGSAP() {
        var groups = {};
        document.querySelectorAll(SELECTOR).forEach(function (el) {
            var parent = el.parentElement;
            var key = parent ? (parent.className || "root") : "root";
            groups[key] = groups[key] || [];
            groups[key].push(el);
        });

        Object.keys(groups).forEach(function (key) {
            groups[key].forEach(function (el, i) {
                if (el.dataset.revealBound) return;
                el.dataset.revealBound = "1";
                var isServiceCard = el.classList.contains("serviceCard3D");
                ScrollTrigger.create({
                    trigger: el,
                    start: isServiceCard ? "top 82%" : "top 88%",
                    once: true,
                    onEnter: function () {
                        var hasExplicitDelay = !!el.dataset.delay;
                        var stagger = isServiceCard ? i * 150 : Math.min(i * 70, 350);
                        setTimeout(function () {
                            el.classList.add("visible");
                        }, hasExplicitDelay ? 0 : stagger);
                    }
                });
            });
        });
    }

    function initFallback() {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: "0px 0px -30px 0px" });

        document.querySelectorAll(SELECTOR).forEach(function (el) {
            if (el.dataset.revealBound) return;
            el.dataset.revealBound = "1";
            observer.observe(el);
        });
    }

    function init() {
        applyClasses();

        if (window.MOTION && window.MOTION.reducedMotion) return;

        if (window.gsap && window.ScrollTrigger) {
            // Defer trigger creation until the page (images, fonts, hero canvas) has
            // fully laid out — creating these against a still-short DOMContentLoaded
            // layout can compute trigger positions that are already "behind" the
            // current scroll, firing once:true onEnter callbacks immediately and
            // permanently, before the user ever scrolls there.
            if (document.readyState === "complete") {
                initWithGSAP();
            } else {
                window.addEventListener("load", initWithGSAP);
            }
        } else if ("IntersectionObserver" in window) {
            initFallback();
        } else {
            document.querySelectorAll(SELECTOR).forEach(function (el) { el.classList.add("visible"); });
        }
    }

    if (window.MOTION) window.MOTION.refreshReveal = init;

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
