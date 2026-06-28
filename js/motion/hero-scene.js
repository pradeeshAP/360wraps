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

    function revealHeadline() {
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
        if (reduced || isSmall || typeof THREE === "undefined") return;

        var canvas = document.createElement("canvas");
        canvas.className = "heroScene";
        canvas.setAttribute("aria-hidden", "true");
        var overlayRef = hero.querySelector(".heroOverlay");
        hero.insertBefore(canvas, overlayRef);

        var width = hero.clientWidth;
        var height = hero.clientHeight;

        var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);

        var scene = new THREE.Scene();
        var camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
        camera.position.z = 60;

        function makePoints(count, spread, color, size, opacity) {
            var positions = new Float32Array(count * 3);
            for (var i = 0; i < count; i++) {
                positions[i * 3] = (Math.random() - 0.5) * spread.x;
                positions[i * 3 + 1] = (Math.random() - 0.5) * spread.y;
                positions[i * 3 + 2] = (Math.random() - 0.5) * spread.z;
            }
            var geometry = new THREE.BufferGeometry();
            geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
            var material = new THREE.PointsMaterial({
                color: color, size: size, transparent: true, opacity: opacity,
                blending: THREE.AdditiveBlending, depthWrite: false
            });
            return new THREE.Points(geometry, material);
        }

        var redLayer = makePoints(110, { x: 140, y: 90, z: 100 }, 0xff2b2b, 0.9, 0.5);
        var whiteLayer = makePoints(70, { x: 160, y: 100, z: 110 }, 0xffffff, 0.55, 0.32);
        scene.add(redLayer, whiteLayer);

        var mouseX = 0, mouseY = 0;
        hero.addEventListener("mousemove", function (e) {
            var rect = hero.getBoundingClientRect();
            mouseX = (e.clientX - rect.left) / rect.width - 0.5;
            mouseY = (e.clientY - rect.top) / rect.height - 0.5;
        });

        var clock = new THREE.Clock();
        var visible = true;

        function animate() {
            requestAnimationFrame(animate);
            if (!visible) return;
            var t = clock.getElapsedTime();
            redLayer.rotation.y = t * 0.02 + mouseX * 0.25;
            redLayer.rotation.x = mouseY * 0.15;
            whiteLayer.rotation.y = -t * 0.015 + mouseX * 0.15;
            camera.position.x += (mouseX * 6 - camera.position.x) * 0.04;
            camera.position.y += (-mouseY * 4 - camera.position.y) * 0.04;
            camera.lookAt(0, 0, 0);
            renderer.render(scene, camera);
        }
        animate();

        new IntersectionObserver(function (entries) {
            visible = entries[0].isIntersecting;
        }, { threshold: 0 }).observe(hero);

        window.addEventListener("resize", function () {
            width = hero.clientWidth;
            height = hero.clientHeight;
            renderer.setSize(width, height);
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
        });
    }

    function init() {
        revealHeadline();
        initMouseParallax();
        initScene();
        initScrollTransition();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
