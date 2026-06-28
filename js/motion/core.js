/**
 * Motion core — Lenis smooth scroll + GSAP ScrollTrigger bridge.
 * Loaded before every other js/motion/* file. Exposes window.MOTION.
 */
(function () {
    "use strict";

    var reducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var isTouch = !!(window.matchMedia && window.matchMedia("(hover: none), (pointer: coarse)").matches);
    var isSmallScreen = window.innerWidth < 769;

    var MOTION = {
        reducedMotion: reducedMotion,
        isTouch: isTouch,
        isSmallScreen: isSmallScreen,
        lenis: null,
        ready: []
    };
    window.MOTION = MOTION;

    document.documentElement.classList.add(reducedMotion ? "motion-reduced" : "motion-enabled");
    if (isTouch) document.documentElement.classList.add("is-touch");

    if (window.gsap && window.ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
        gsap.ticker.lagSmoothing(0);
    }

    function initLenis() {
        if (reducedMotion || typeof window.Lenis === "undefined") return null;

        var lenis = new window.Lenis({
            duration: 1.05,
            easing: function (t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); },
            smoothWheel: true,
            wheelMultiplier: 1,
            touchMultiplier: 1.15,
            normalizeWheel: true
        });

        lenis.on("scroll", function () {
            if (window.ScrollTrigger) window.ScrollTrigger.update();
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);

        return lenis;
    }

    MOTION.lenis = initLenis();

    /** Run a callback once core motion is ready (immediately — kept for future async needs). */
    MOTION.onReady = function (fn) {
        try { fn(MOTION); } catch (err) { /* swallow to avoid breaking unrelated scripts */ }
    };

    // Smooth in-page anchor scrolling via Lenis, falls back to native.
    document.addEventListener("click", function (e) {
        var link = e.target.closest && e.target.closest('a[href^="#"]');
        if (!link) return;
        var id = link.getAttribute("href");
        if (!id || id.length < 2) return;
        var target;
        try { target = document.querySelector(id); } catch (err) { return; }
        if (!target) return;
        e.preventDefault();
        if (MOTION.lenis) {
            MOTION.lenis.scrollTo(target, { offset: -90, duration: 1.3 });
        } else {
            target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
        }
    });

    var resizeTimer;
    window.addEventListener("resize", function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
            if (window.ScrollTrigger) window.ScrollTrigger.refresh();
        }, 200);
    });

    window.addEventListener("load", function () {
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
})();
