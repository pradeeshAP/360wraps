/**
 * Generic 3D pointer-tilt for any element with [data-tilt].
 * Optional inner element .tiltGlow gets a synced radial highlight.
 * Optional [data-tilt-max] overrides the rotation amount (degrees).
 */
(function () {
    "use strict";
    if (window.MOTION && (window.MOTION.reducedMotion || window.MOTION.isTouch)) return;

    function attach(el) {
        if (el.dataset.tiltAttached) return;
        el.dataset.tiltAttached = "1";

        var max = parseFloat(el.dataset.tiltMax) || 8;
        el.style.transformStyle = "preserve-3d";

        el.addEventListener("mousemove", function (e) {
            var rect = el.getBoundingClientRect();
            var px = (e.clientX - rect.left) / rect.width;
            var py = (e.clientY - rect.top) / rect.height;
            var rx = (py - 0.5) * -max;
            var ry = (px - 0.5) * max;
            el.style.transform = "perspective(900px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateZ(6px)";

            var glow = el.querySelector(".tiltGlow");
            if (glow) {
                glow.style.background = "radial-gradient(circle at " + (px * 100) + "% " + (py * 100) + "%, rgba(255,255,255,0.16), transparent 60%)";
            }
        });

        el.addEventListener("mouseleave", function () {
            el.style.transform = "perspective(900px) rotateX(0) rotateY(0) translateZ(0)";
        });
    }

    function init() {
        document.querySelectorAll("[data-tilt]").forEach(attach);
    }

    if (window.MOTION) window.MOTION.refreshTilt = init;

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
