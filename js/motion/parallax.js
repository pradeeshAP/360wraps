/**
 * Generic depth/parallax engine. Hooks into declarative attributes
 * so later markup can opt in without touching this file again:
 *   data-speed="-0.3..0.3"  -> scroll-scrubbed translateY (relative to closest [data-parallax-root] or parent)
 *   data-float              -> gentle infinite vertical drift (foreground/background elements)
 */
(function () {
    "use strict";
    if (!window.gsap || !window.ScrollTrigger) return;
    if (window.MOTION && window.MOTION.reducedMotion) return;

    function initSpeedLayers() {
        document.querySelectorAll("[data-speed]").forEach(function (el) {
            var speed = parseFloat(el.dataset.speed);
            if (!speed) return;
            gsap.to(el, {
                yPercent: speed * 18,
                ease: "none",
                scrollTrigger: {
                    trigger: el.closest("[data-parallax-root]") || el.parentElement || el,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true
                }
            });
        });
    }

    function initFloats() {
        document.querySelectorAll("[data-float]").forEach(function (el, i) {
            gsap.to(el, {
                y: 14,
                duration: 2.6 + (i % 3) * 0.4,
                ease: "sine.inOut",
                repeat: -1,
                yoyo: true,
                delay: i * 0.15
            });
        });
    }

    function init() {
        initSpeedLayers();
        initFloats();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
