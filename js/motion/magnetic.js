/** Magnetic pull + ripple feedback for primary interactive elements. */
(function () {
    "use strict";
    if (!window.MOTION) return;

    var strength = (window.MOTION.isTouch || window.MOTION.reducedMotion) ? 0 : 0.4;
    var selector = 'a.heroCta, .btn, .packageCard button, .backButton, .whatsapp, .adminButton, ' +
        '.prevTestimonial, .nextTestimonial, .prevBrand, .nextBrand, .contactForm button, .heroButtons a, .faqQuestion';

    document.querySelectorAll(selector).forEach(function (el) {
        el.setAttribute("data-magnetic", "");
        el.classList.add("rippleTarget");

        if (strength) {
            el.addEventListener("mousemove", function (e) {
                var rect = el.getBoundingClientRect();
                var relX = e.clientX - rect.left - rect.width / 2;
                var relY = e.clientY - rect.top - rect.height / 2;
                el.style.transform = "translate(" + (relX * strength * 0.35) + "px," + (relY * strength * 0.35) + "px)";
            });
            el.addEventListener("mouseleave", function () {
                el.style.transform = "translate(0,0)";
            });
        }

        el.addEventListener("click", function (e) {
            var rect = el.getBoundingClientRect();
            var size = Math.max(rect.width, rect.height);
            var span = document.createElement("span");
            span.className = "rippleSpan";
            span.style.width = span.style.height = size + "px";
            span.style.left = (e.clientX - rect.left - size / 2) + "px";
            span.style.top = (e.clientY - rect.top - size / 2) + "px";
            el.appendChild(span);
            setTimeout(function () { span.remove(); }, 650);
        });
    });
})();
