/**
 * Carousel logic re-runs every time testimonial content is (re)rendered
 * (static fallback on first paint, then again once live data replaces the
 * cards). next/prev/track listeners are bound to the DOM only once — they
 * delegate through `testimonialState`, which each init() call repoints at
 * its own fresh `goTo`/`startAutoplay` closures, so navigation never goes
 * stale after the cards are swapped out from under it.
 */
var testimonialState = { next: function () {}, prev: function () {}, startAutoplay: function () {}, stopAutoplay: function () {} };
var autoplayTimer;

function initTestimonialCarousel() {
    const track = document.querySelector(".testimonialTrack");
    const cards = document.querySelectorAll(".testimonialCard");
    const next = document.querySelector(".nextTestimonial");
    const prev = document.querySelector(".prevTestimonial");
    const dotsContainer = document.querySelector(".testimonialDots");

    clearInterval(autoplayTimer);

    if (!track || !cards.length) return;

    let current = 0;

    function goTo(index) {
        current = (index + cards.length) % cards.length;
        track.style.transform = "translateX(-" + current * 100 + "%)";

        cards.forEach(function (card, i) {
            card.classList.toggle("activeCard", i === current);
        });

        if (dotsContainer) {
            dotsContainer.querySelectorAll("button").forEach(function (dot, i) {
                dot.classList.toggle("active", i === current);
                dot.setAttribute("aria-selected", i === current ? "true" : "false");
            });
        }
    }

    function startAutoplay() {
        clearInterval(autoplayTimer);
        autoplayTimer = setInterval(function () {
            goTo(current + 1);
        }, 5500);
    }

    testimonialState.next = function () { goTo(current + 1); startAutoplay(); };
    testimonialState.prev = function () { goTo(current - 1); startAutoplay(); };
    testimonialState.startAutoplay = startAutoplay;
    testimonialState.stopAutoplay = function () { clearInterval(autoplayTimer); };

    if (dotsContainer) {
        dotsContainer.innerHTML = "";
        cards.forEach(function (_, i) {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = i === 0 ? "active" : "";
            dot.setAttribute("role", "tab");
            dot.setAttribute("aria-label", "Show testimonial " + (i + 1));
            dot.setAttribute("aria-selected", i === 0 ? "true" : "false");
            dot.addEventListener("click", function () {
                goTo(i);
                startAutoplay();
            });
            dotsContainer.appendChild(dot);
        });
    }

    if (next && !next.dataset.testimonialBound) {
        next.dataset.testimonialBound = "1";
        next.addEventListener("click", function () { testimonialState.next(); });
    }

    if (prev && !prev.dataset.testimonialBound) {
        prev.dataset.testimonialBound = "1";
        prev.addEventListener("click", function () { testimonialState.prev(); });
    }

    if (!track.dataset.testimonialBound) {
        track.dataset.testimonialBound = "1";
        track.addEventListener("mouseenter", function () { testimonialState.stopAutoplay(); });
        track.addEventListener("mouseleave", function () { testimonialState.startAutoplay(); });
    }

    goTo(0);
    startAutoplay();
}

window.initTestimonialCarousel = initTestimonialCarousel;

document.addEventListener("DOMContentLoaded", initTestimonialCarousel);
