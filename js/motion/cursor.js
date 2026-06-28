/** Premium custom cursor — desktop pointer devices only. */
(function () {
    "use strict";
    if (!window.MOTION || window.MOTION.reducedMotion || window.MOTION.isTouch) return;

    var dot = document.createElement("div");
    dot.className = "cursorDot";
    var ring = document.createElement("div");
    ring.className = "cursorRing";
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    var mouseX = window.innerWidth / 2;
    var mouseY = window.innerHeight / 2;
    var ringX = mouseX;
    var ringY = mouseY;

    window.addEventListener("mousemove", function (e) {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.transform = "translate(" + mouseX + "px," + mouseY + "px) translate(-50%,-50%)";
    });

    function loop() {
        ringX += (mouseX - ringX) * 0.18;
        ringY += (mouseY - ringY) * 0.18;
        ring.style.transform = "translate(" + ringX + "px," + ringY + "px) translate(-50%,-50%)";
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    var hoverSelector = 'a, button, [data-magnetic], [data-tilt], .galleryCard, .packageCard, .brandCard, .valueCard, input, textarea, select, .panel';

    document.addEventListener("mouseover", function (e) {
        if (e.target.closest && e.target.closest(hoverSelector)) ring.classList.add("is-hover");
    });
    document.addEventListener("mouseout", function (e) {
        if (e.target.closest && e.target.closest(hoverSelector)) ring.classList.remove("is-hover");
    });
    document.addEventListener("mousedown", function () { ring.classList.add("is-down"); });
    document.addEventListener("mouseup", function () { ring.classList.remove("is-down"); });
    document.addEventListener("mouseleave", function () {
        dot.classList.add("is-hidden");
        ring.classList.add("is-hidden");
    });
    document.addEventListener("mouseenter", function () {
        dot.classList.remove("is-hidden");
        ring.classList.remove("is-hidden");
    });
})();
