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
            if (window.gsap) {
                gsap.to(loader.querySelector("h1"), { y: -20, duration: 0.6, ease: "power2.in" });
                gsap.to(loader, {
                    opacity: 0,
                    duration: 0.8,
                    ease: "power2.inOut",
                    onComplete: function () { loader.style.display = "none"; }
                });
            } else {
                loader.style.transition = "opacity .8s";
                loader.style.opacity = "0";
                setTimeout(function () { loader.style.display = "none"; }, 800);
            }
        }, 350);
    });
})();
