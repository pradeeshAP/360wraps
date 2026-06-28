/** Nav scroll state — adds .scrolled to <nav> once the page moves past the hero. */
(function () {
    "use strict";
    var nav = document.querySelector("nav");
    if (!nav) return;

    var ticking = false;
    function update() {
        nav.classList.toggle("scrolled", window.scrollY > 40);
        ticking = false;
    }
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
})();
