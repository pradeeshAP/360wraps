/** Contact page polish — animated map reveal. contact.html only. */
(function () {
    "use strict";
    var mapWrap = document.querySelector(".contactRight");
    if (!mapWrap) return;

    var reduced = window.MOTION && window.MOTION.reducedMotion;

    if (reduced || !window.gsap || !window.ScrollTrigger) {
        mapWrap.classList.add("inView");
        return;
    }

    gsap.set(mapWrap, { clipPath: "inset(0% 0% 100% 0%)", opacity: 0.4 });

    ScrollTrigger.create({
        trigger: mapWrap,
        start: "top 85%",
        once: true,
        onEnter: function () {
            gsap.to(mapWrap, {
                clipPath: "inset(0% 0% 0% 0%)",
                opacity: 1,
                duration: 1.1,
                ease: "power3.out"
            });
        }
    });
})();
