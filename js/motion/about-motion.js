/** About page motion — about.html only. */
(function () {
    "use strict";
    var reduced = window.MOTION && window.MOTION.reducedMotion;
    var hasGSAP = !!(window.gsap && window.ScrollTrigger);

    function initHeroEntrance() {
        var hero = document.querySelector(".aboutHero .heroContent");
        if (!hero || !window.gsap) return;
        var span = hero.querySelector("span");
        var h1 = hero.querySelector("h1");
        var p = hero.querySelector("p");
        var tl = gsap.timeline({ delay: 0.2 });

        [span, h1, p].forEach(function (el, i) {
            if (!el) return;
            gsap.set(el, { opacity: 0, y: 26 });
            tl.to(el, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, i * 0.12);
        });
    }

    function initPortraitReveal(containerSelector, portraitSelector) {
        var container = document.querySelector(containerSelector);
        var img = container ? container.querySelector(portraitSelector + " img") : null;
        if (!container || !img) return;

        if (reduced || !hasGSAP) {
            container.classList.add("portraitInView");
            return;
        }

        gsap.set(img, { clipPath: "inset(0% 100% 0% 0%)" });

        ScrollTrigger.create({
            trigger: container,
            start: "top 80%",
            once: true,
            onEnter: function () {
                gsap.to(img, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power3.inOut" });
                container.classList.add("portraitInView");
            }
        });
    }

    function initTimelineLine() {
        var fill = document.querySelector(".timelineLineFill");
        var timeline = document.querySelector(".timeline");
        if (!fill || !timeline || reduced || !hasGSAP) return;

        gsap.to(fill, {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
                trigger: timeline,
                start: "top 70%",
                end: "bottom 70%",
                scrub: true
            }
        });
    }

    function initPortraits() {
        initPortraitReveal(".aboutImage", ".aboutPortrait");
        initPortraitReveal(".teamCard", ".teamPortrait");
    }

    function init() {
        initHeroEntrance();
        initTimelineLine();

        // Defer once:true ScrollTrigger creation until full page load so trigger
        // positions are computed against final layout, not a still-short
        // DOMContentLoaded layout that could fire onEnter prematurely/permanently.
        if (document.readyState === "complete") {
            initPortraits();
        } else {
            window.addEventListener("load", initPortraits);
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
