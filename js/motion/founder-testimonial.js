/**
 * Founder cinematic portrait reveal + signature draw — index.html only.
 */
(function () {
    "use strict";
    var founderRight = document.querySelector(".founderRight");
    if (!founderRight) return;

    var reduced = window.MOTION && window.MOTION.reducedMotion;
    var portraitImg = founderRight.querySelector(".founderPortrait img");

    function initPortraitReveal() {
        if (!portraitImg) return;

        if (reduced || !window.gsap || !window.ScrollTrigger) {
            founderRight.classList.add("inView");
            return;
        }

        gsap.set(portraitImg, { clipPath: "inset(0% 100% 0% 0%)" });

        ScrollTrigger.create({
            trigger: founderRight,
            start: "top 75%",
            once: true,
            onEnter: function () {
                gsap.to(portraitImg, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power3.inOut" });
                founderRight.classList.add("inView");
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initPortraitReveal);
    } else {
        initPortraitReveal();
    }
})();
