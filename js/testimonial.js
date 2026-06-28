document.addEventListener("DOMContentLoaded", function () {
    const track = document.querySelector(".testimonialTrack");
    const cards = document.querySelectorAll(".testimonialCard");
    const next = document.querySelector(".nextTestimonial");
    const prev = document.querySelector(".prevTestimonial");
    const dotsContainer = document.querySelector(".testimonialDots");

    if (!track || !cards.length) return;

    let current = 0;
    let autoplayTimer;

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

    if (dotsContainer) {
        cards.forEach(function (_, i) {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = i === 0 ? "active" : "";
            dot.setAttribute("aria-label", "Show testimonial " + (i + 1));
            dot.setAttribute("aria-selected", i === 0 ? "true" : "false");
            dot.addEventListener("click", function () {
                goTo(i);
                startAutoplay();
            });
            dotsContainer.appendChild(dot);
        });
    }

    if (next) {
        next.addEventListener("click", function () {
            goTo(current + 1);
            startAutoplay();
        });
    }

    if (prev) {
        prev.addEventListener("click", function () {
            goTo(current - 1);
            startAutoplay();
        });
    }

    goTo(0);
    startAutoplay();

    track.addEventListener("mouseenter", function () { clearInterval(autoplayTimer); });
    track.addEventListener("mouseleave", startAutoplay);
});
