/**
 * Gallery premium motion — gallery.html only.
 * Runs after js/gallery.js has built #galleryGrid. Adds depth-staggered
 * reveal variants, event-delegated 3D hover tilt, and an opt-in
 * before/after reveal slider for any card carrying data-before/data-after.
 */
(function () {
    "use strict";
    var grid = document.getElementById("galleryGrid");
    if (!grid) return;

    var reduced = window.MOTION && (window.MOTION.reducedMotion || window.MOTION.isTouch);

    function applyDepthVariants() {
        grid.querySelectorAll(".galleryCard").forEach(function (card, i) {
            if (card.dataset.depthApplied) return;
            card.dataset.depthApplied = "1";
            card.classList.add(i % 2 === 0 ? "reveal-up" : "reveal-scale");
        });
    }

    function initBeforeAfter() {
        grid.querySelectorAll(".galleryCard[data-before][data-after]").forEach(function (card) {
            if (card.dataset.baInit) return;
            card.dataset.baInit = "1";

            var before = card.dataset.before;
            var after = card.dataset.after;
            var img = card.querySelector("img");
            if (!img) return;

            img.src = after;

            var wrap = document.createElement("div");
            wrap.className = "baWrap";

            var beforeImg = document.createElement("img");
            beforeImg.src = before;
            beforeImg.alt = img.alt + " (before)";
            beforeImg.className = "baBefore";

            var handle = document.createElement("div");
            handle.className = "baHandle";
            handle.innerHTML = '<span></span>';

            wrap.appendChild(beforeImg);
            wrap.appendChild(handle);
            card.appendChild(wrap);
            card.classList.add("hasBeforeAfter");

            function setSplit(pct) {
                pct = Math.max(0, Math.min(100, pct));
                beforeImg.style.clipPath = "inset(0 " + (100 - pct) + "% 0 0)";
                handle.style.left = pct + "%";
            }
            setSplit(50);

            card.addEventListener("mousemove", function (e) {
                var rect = card.getBoundingClientRect();
                setSplit(((e.clientX - rect.left) / rect.width) * 100);
            });
            card.addEventListener("touchmove", function (e) {
                if (!e.touches || !e.touches.length) return;
                var rect = card.getBoundingClientRect();
                setSplit(((e.touches[0].clientX - rect.left) / rect.width) * 100);
            });
        });
    }

    function initTiltDelegation() {
        if (reduced) return;

        grid.addEventListener("mousemove", function (e) {
            var card = e.target.closest(".galleryCard");
            if (!card) return;
            var rect = card.getBoundingClientRect();
            var px = (e.clientX - rect.left) / rect.width;
            var py = (e.clientY - rect.top) / rect.height;
            var rx = (py - 0.5) * -7;
            var ry = (px - 0.5) * 7;
            card.style.transform = "perspective(800px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-10px) scale(1.02)";
        });

        grid.addEventListener("mouseout", function (e) {
            var card = e.target.closest(".galleryCard");
            if (!card) return;
            if (card.contains(e.relatedTarget)) return;
            card.style.transform = "";
        });
    }

    function init() {
        applyDepthVariants();
        initBeforeAfter();
        initTiltDelegation();
        new MutationObserver(function () {
            applyDepthVariants();
            initBeforeAfter();
        }).observe(grid, { childList: true });
    }

    init();
})();
