/**
 * Bikes & Cars showcase motion — bikes.html / cars.html only.
 * Scroll-driven "vehicle approaching camera" hero zoom + content parallax.
 */
(function () {
    "use strict";
    var hero = document.querySelector(".bikeHero, .carHero");
    if (!hero) return;

    var reduced = window.MOTION && window.MOTION.reducedMotion;
    var isSmall = window.MOTION && window.MOTION.isSmallScreen;
    var isTouch = window.MOTION && window.MOTION.isTouch;

    function initScene() {
        if (reduced || isSmall || isTouch || !window.MOTION || !window.MOTION.createParticleLayer) return;
        window.MOTION.createParticleLayer(hero, hero.querySelector(".heroContent"), [
            { count: 90, spread: { x: 130, y: 85, z: 90 }, color: 0xff2b2b, size: 0.85, opacity: 0.45 },
            { count: 55, spread: { x: 150, y: 95, z: 100 }, color: 0xffffff, size: 0.5, opacity: 0.28 }
        ]);
    }

    function initHeroZoom() {
        if (reduced || !window.gsap || !window.ScrollTrigger) return;
        var content = hero.querySelector(".heroContent");

        hero.style.backgroundSize = "cover";
        hero.style.willChange = "filter";

        ScrollTrigger.create({
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: true,
            onUpdate: function (self) {
                var scale = 100 + self.progress * 22;
                hero.style.backgroundSize = scale + "% " + scale + "%";
                hero.style.filter = "brightness(" + (1 - self.progress * 0.35) + ")";
                if (content) {
                    content.style.opacity = String(1 - self.progress * 1.1);
                    content.style.transform = "translateY(" + (self.progress * -50) + "px) scale(" + (1 - self.progress * 0.06) + ")";
                }
            }
        });
    }

    function initHeroEntrance() {
        if (!window.gsap) return;
        var span = hero.querySelector(".heroContent span");
        var h1 = hero.querySelector(".heroContent h1");
        var p = hero.querySelector(".heroContent p");
        var buttons = hero.querySelector(".heroButtons");
        var tl = gsap.timeline({ delay: 0.2 });

        [span, h1, p, buttons].forEach(function (el, i) {
            if (!el) return;
            gsap.set(el, { opacity: 0, y: 26 });
            tl.to(el, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, i * 0.12);
        });
    }

    function init() {
        initHeroEntrance();
        initHeroZoom();
        initScene();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
