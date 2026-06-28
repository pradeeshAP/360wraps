/** Cinematic loading sequence with progress bar. */
(function () {
    "use strict";
    var loader = document.querySelector(".loader");
    if (!loader) return;

    var bar = loader.querySelector(".loaderBar span");
    var reduced = window.MOTION && window.MOTION.reducedMotion;

    function setBar(v) {
        if (bar) bar.style.width = v + "%";
    }

    if (reduced) {
        window.addEventListener("load", function () {
            loader.style.transition = "opacity .4s";
            loader.style.opacity = "0";
            setTimeout(function () { loader.style.display = "none"; }, 400);
        });
        return;
    }

    var progress = 0;
    var ticker = setInterval(function () {
        progress += (90 - progress) * 0.12 + 0.4;
        if (progress > 90) progress = 90;
        setBar(progress);
    }, 80);

    window.addEventListener("load", function () {
        clearInterval(ticker);
        setBar(100);

        setTimeout(function () {
            var content = loader.querySelector(".loaderContent");
            var panelLeft = loader.querySelector(".loaderPanelLeft");
            var panelRight = loader.querySelector(".loaderPanelRight");

            if (window.gsap && content && panelLeft && panelRight) {
                var tl = gsap.timeline({
                    onComplete: function () { loader.style.display = "none"; }
                });
                // Logo + bar dissolve and lift first...
                tl.to(content, { opacity: 0, y: -16, scale: 0.9, duration: 0.45, ease: "power2.in" });
                // ...then the two halves push apart like doors, revealing the page.
                tl.to(panelLeft, { xPercent: -100, duration: 0.9, ease: "power3.inOut" }, 0.15);
                tl.to(panelRight, { xPercent: 100, duration: 0.9, ease: "power3.inOut" }, 0.15);
            } else {
                loader.style.transition = "opacity .8s";
                loader.style.opacity = "0";
                setTimeout(function () { loader.style.display = "none"; }, 800);
            }
        }, 350);
    });
})();
