function animateCounter(element, target, duration) {
    const start = 0;
    const startTime = performance.now();

    function update(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const value = Math.floor(start + (target - start) * progress);
        element.textContent = value.toLocaleString("en-IN") + (element.dataset.suffix || "+");
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

const counterTargets = document.querySelectorAll("[data-count], .valueCard h3[data-count]");

if (counterTargets.length && "IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const target = parseInt(el.dataset.count, 10);
                    if (!isNaN(target)) {
                        animateCounter(el, target, 2000);
                    }
                    counterObserver.unobserve(el);
                }
            });
        },
        { threshold: 0.5 }
    );

    counterTargets.forEach(function (el) {
        counterObserver.observe(el);
    });
}
