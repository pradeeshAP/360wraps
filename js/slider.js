(function () {
    "use strict";

    var DEFAULT_IMAGES = [
        "images/slider/slider.jpeg",
        "images/slider/slider1.jpeg",
        "images/slider/slider2.jpeg",
        "images/slider/slider3.jpeg",
        "images/slider/slider4.jpeg",
        "images/slider/slider5.jpeg",
        "images/slider/slider6.jpeg"
    ];

    var rotateTimer = null;

    /**
     * Starts (or restarts, if already running) the two-layer crossfade.
     * Called once on page load with the static fallback list, then again
     * by js/content/home.js with live HeroSlide image URLs once they
     * arrive — restarting cleanly clears the previous interval so there's
     * never more than one rotation running.
     */
    function startHeroSlider(images) {
        var hero = document.querySelector(".hero");
        if (!hero) return;

        var slides = hero.querySelectorAll(".hero-slide");
        var list = (images && images.length) ? images : DEFAULT_IMAGES;
        if (slides.length < 2 || !list.length) return;

        clearInterval(rotateTimer);

        var current = 0;
        var activeLayer = 0;
        var layerA = slides[0];
        var layerB = slides[1];

        layerA.style.backgroundImage = "url('" + list[0] + "')";
        layerA.classList.add("active");
        layerB.classList.remove("active");
        layerB.style.backgroundImage = "";

        var preload = new Image();
        preload.src = list[1] || list[0];

        if (list.length > 1) {
            rotateTimer = setInterval(function () {
                current = (current + 1) % list.length;
                var nextLayer = activeLayer === 0 ? layerB : layerA;
                var prevLayer = activeLayer === 0 ? layerA : layerB;

                nextLayer.style.backgroundImage = "url('" + list[current] + "')";
                nextLayer.classList.add("active");
                prevLayer.classList.remove("active");
                activeLayer = activeLayer === 0 ? 1 : 0;

                var preloadNext = new Image();
                preloadNext.src = list[(current + 1) % list.length];
            }, 5000);
        }
    }

    window.startHeroSlider = startHeroSlider;

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () { startHeroSlider(); });
    } else {
        startHeroSlider();
    }
})();
