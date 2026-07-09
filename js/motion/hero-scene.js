/**
 * Cinematic home hero — index.html only.
 * Three.js depth/light particle layer + mouse parallax + SplitType
 * headline reveal + scroll-controlled dolly-out transition.
 */
(function () {
    "use strict";
    var hero = document.querySelector(".hero");
    if (!hero) return;

    var reduced = window.MOTION && window.MOTION.reducedMotion;
    var isSmall = window.MOTION && window.MOTION.isSmallScreen;

    var headlineRevealed = false;

    function revealHeadline() {
        if (headlineRevealed) return;
        headlineRevealed = true;
        if (!window.gsap) return;
        var span = hero.querySelector(".heroOverlay span");
        var h1 = hero.querySelector(".heroOverlay h1");
        var p = hero.querySelector(".heroOverlay p");
        var cta = hero.querySelector(".heroCta");
        var tl = gsap.timeline({ delay: 0.3 });
        var chars = null;

        if (window.SplitType && h1) {
            try {
                chars = new SplitType(h1, { types: "words, chars" }).chars;
            } catch (err) {
                chars = null;
            }
        }

        if (chars && chars.length) {
            gsap.set(chars, { opacity: 0, y: 40, filter: "blur(8px)" });
            tl.to(chars, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9, stagger: 0.025, ease: "power3.out" }, 0.15);
        } else if (h1) {
            gsap.set(h1, { opacity: 0, y: 30 });
            tl.to(h1, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, 0.15);
        }

        if (span) {
            gsap.set(span, { opacity: 0 });
            tl.to(span, { opacity: 1, duration: 0.7, ease: "power2.out" }, 0);
        }
        if (p) {
            gsap.set(p, { opacity: 0, y: 20 });
            tl.to(p, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }, 0.6);
        }
        if (cta) {
            gsap.set(cta, { opacity: 0, y: 20 });
            tl.to(cta, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }, 0.75);
        }
    }

    function initMouseParallax() {
        if (reduced || isSmall || !window.gsap) return;
        var overlay = hero.querySelector(".heroOverlay");
        if (!overlay) return;

        hero.addEventListener("mousemove", function (e) {
            var rect = hero.getBoundingClientRect();
            var px = (e.clientX - rect.left) / rect.width - 0.5;
            var py = (e.clientY - rect.top) / rect.height - 0.5;
            gsap.to(overlay, { x: px * 18, y: py * 12, duration: 0.6, ease: "power2.out" });
            hero.querySelectorAll(".hero-slide").forEach(function (slide) {
                gsap.to(slide, { x: px * -14, y: py * -10, duration: 1, ease: "power2.out" });
            });
        });

        hero.addEventListener("mouseleave", function () {
            gsap.to(overlay, { x: 0, y: 0, duration: 0.8, ease: "power2.out" });
            hero.querySelectorAll(".hero-slide").forEach(function (slide) {
                gsap.to(slide, { x: 0, y: 0, duration: 0.8, ease: "power2.out" });
            });
        });
    }

    function initScrollTransition() {
        if (reduced || !window.gsap || !window.ScrollTrigger) return;
        var overlay = hero.querySelector(".heroOverlay");
        var slides = hero.querySelectorAll(".hero-slide");
        var scene = hero.querySelector(".heroScene");

        var tl = gsap.timeline({
            scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true }
        })
            .to(overlay, { opacity: 0, y: -50, scale: 0.96, ease: "none" }, 0)
            .to(slides, { scale: 1.12, ease: "none" }, 0);

        if (scene) tl.to(scene, { opacity: 0, ease: "none" }, 0);
    }

    function initScene() {
        if (reduced || isSmall || !window.MOTION || !window.MOTION.createParticleLayer) return;
        window.MOTION.createParticleLayer(hero, hero.querySelector(".heroOverlay"), [
            { count: 110, spread: { x: 140, y: 90, z: 100 }, color: 0xff2b2b, size: 0.9, opacity: 0.5 },
            { count: 70, spread: { x: 160, y: 100, z: 110 }, color: 0xffffff, size: 0.55, opacity: 0.32 }
        ]);
    }

    function init() {
        // Headline reveal is normally triggered explicitly by the home-page
        // content loader (window.MOTION.revealHero) right after it injects
        // live hero copy, so SplitType never splits placeholder text. This
        // timeout is only a safety net in case that script is slow, errors,
        // or isn't present at all — the headline must never stay hidden.
        setTimeout(revealHeadline, 700);
        initMouseParallax();
        initScene();
        initScrollTransition();
    }

    if (window.MOTION) window.MOTION.revealHero = revealHeadline;

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
