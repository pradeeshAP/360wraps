const topButton = document.querySelector(".backButton, .scrollTop");

if (topButton) {
    topButton.addEventListener("click", function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

// Nav glass-blur-on-scroll is owned by js/motion/nav-motion.js (toggles
// .scrolled, styled in css/motion.css) — no inline handling needed here.
// The gallery lightbox is owned by js/motion/gallery-lightbox.js, which
// binds directly to #galleryGrid .galleryCard — no inline handling needed
// here either.

const progressBar = document.querySelector(".progressBar");
if (progressBar) {
    let ticking = false;
    const updateProgress = function () {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
        progressBar.style.width = progress + "%";
        ticking = false;
    };
    window.addEventListener("scroll", function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(updateProgress);
    }, { passive: true });
    updateProgress();
}

// Delegated (not bound per-button) so "Choose Package" still works after
// js/content/home.js rebuilds .packageCard markup from live API data.
document.addEventListener("click", function (e) {
    const btn = e.target.closest(".packageCard button");
    if (!btn) return;
    const packageName = btn.closest(".packageCard")?.querySelector("h3")?.textContent || "Package";
    window.location.href = "contact.html?package=" + encodeURIComponent(packageName);
});
