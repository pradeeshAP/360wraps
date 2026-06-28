/**
 * Gallery lightbox — click any gallery image to view it fullscreen with
 * prev/next navigation. Respects the live filter state and reduced motion.
 */
(function () {
    "use strict";
    var grid = document.getElementById("galleryGrid");
    if (!grid) return;

    var reduced = window.MOTION && window.MOTION.reducedMotion;

    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("aria-hidden", "true");
    box.innerHTML =
        '<button type="button" class="lightboxClose" aria-label="Close">&times;</button>' +
        '<button type="button" class="lightboxPrev" aria-label="Previous image">&#8249;</button>' +
        '<div class="lightboxStage"><img class="lightboxImg" src="" alt=""></div>' +
        '<button type="button" class="lightboxNext" aria-label="Next image">&#8250;</button>' +
        '<div class="lightboxCounter"></div>';
    document.body.appendChild(box);

    var imgEl = box.querySelector(".lightboxImg");
    var counterEl = box.querySelector(".lightboxCounter");
    var items = [];
    var index = 0;

    function visibleCards() {
        return Array.prototype.slice.call(grid.querySelectorAll(".galleryCard:not(.filterHidden)"));
    }

    function show(i) {
        if (!items.length) return;
        index = (i + items.length) % items.length;
        var card = items[index];
        var img = card.querySelector("img");
        imgEl.src = img.src;
        imgEl.alt = img.alt;
        counterEl.textContent = (index + 1) + " / " + items.length;
    }

    function open(card) {
        items = visibleCards();
        var startIndex = items.indexOf(card);
        if (startIndex < 0) startIndex = 0;
        show(startIndex);
        box.classList.add("active");
        box.setAttribute("aria-hidden", "false");
        document.body.classList.add("lightboxOpen");
        if (window.MOTION && window.MOTION.lenis) window.MOTION.lenis.stop();
    }

    function close() {
        box.classList.remove("active");
        box.setAttribute("aria-hidden", "true");
        document.body.classList.remove("lightboxOpen");
        if (window.MOTION && window.MOTION.lenis) window.MOTION.lenis.start();
    }

    grid.addEventListener("click", function (e) {
        var card = e.target.closest(".galleryCard");
        if (!card || card.classList.contains("filterHidden")) return;
        open(card);
    });

    box.querySelector(".lightboxClose").addEventListener("click", close);
    box.querySelector(".lightboxPrev").addEventListener("click", function () { show(index - 1); });
    box.querySelector(".lightboxNext").addEventListener("click", function () { show(index + 1); });

    box.addEventListener("click", function (e) {
        if (e.target === box) close();
    });

    document.addEventListener("keydown", function (e) {
        if (!box.classList.contains("active")) return;
        if (e.key === "Escape") close();
        if (e.key === "ArrowLeft") show(index - 1);
        if (e.key === "ArrowRight") show(index + 1);
    });

    if (reduced) box.style.transition = "none";
})();
