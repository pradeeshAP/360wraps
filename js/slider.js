const hero = document.querySelector(".hero");

if (hero) {
    const slides = hero.querySelectorAll(".hero-slide");
    const images = [
        "images/slider/slider.jpeg",
        "images/slider/slider1.jpeg",
        "images/slider/slider2.jpeg",
        "images/slider/slider3.jpeg",
        "images/slider/slider4.jpeg",
        "images/slider/slider5.jpeg",
        "images/slider/slider6.jpeg"
    ];

    if (slides.length >= 2) {
        let current = 0;
        let activeLayer = 0;
        const layerA = slides[0];
        const layerB = slides[1];

        layerA.style.backgroundImage = "url('" + images[0] + "')";
        layerA.classList.add("active");

        const preload = new Image();
        preload.src = images[1];

        setInterval(function () {
            current = (current + 1) % images.length;
            const nextLayer = activeLayer === 0 ? layerB : layerA;
            const prevLayer = activeLayer === 0 ? layerA : layerB;

            nextLayer.style.backgroundImage = "url('" + images[current] + "')";
            nextLayer.classList.add("active");
            prevLayer.classList.remove("active");
            activeLayer = activeLayer === 0 ? 1 : 0;

            const preloadNext = new Image();
            preloadNext.src = images[(current + 1) % images.length];
        }, 5000);
    }
}
