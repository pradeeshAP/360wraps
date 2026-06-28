const REVEAL_SELECTORS = [
    ".founderLeft",
    ".founderRight",
    ".panel",
    ".packageCard",
    ".projectRow",
    ".whyLeft",
    ".whyItem",
    ".testimonialSection .sectionTitle",
    ".blogContainer > *",
    ".faqLeft",
    ".faqItem",
    ".contactLeft",
    ".contactRight",
    ".brandCard",
    ".introSection",
    ".sectionHeading",
    ".aboutBlock",
    ".valueCard",
    ".teamCard",
    ".timelineItem"
];

function initScrollReveal() {
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.15, rootMargin: "0px 0px -30px 0px" }
    );

    document.querySelectorAll(REVEAL_SELECTORS.join(",")).forEach(function (el, index) {
        const variants = ["reveal-up", "reveal-left", "reveal-right", "reveal-scale"];
        const variant = el.dataset.reveal || variants[index % variants.length];
        el.classList.add("reveal", variant);
        if (el.dataset.delay) {
            el.style.transitionDelay = el.dataset.delay;
        }
        observer.observe(el);
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initScrollReveal);
} else {
    initScrollReveal();
}
