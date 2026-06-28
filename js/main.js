const topButton = document.querySelector(".backButton, .scrollTop");

if (topButton) {
    topButton.addEventListener("click", function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

const cards = document.querySelectorAll(".serviceCard");

if (cards.length) {
    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.style.opacity = "1";
                entry.target.style.transform = "translateY(0)";
            }
        });
    });

    cards.forEach(function (card) {
        card.style.opacity = "0";
        card.style.transform = "translateY(40px)";
        card.style.transition = "0.8s";
        observer.observe(card);
    });
}

document.querySelectorAll(".galleryGrid img, .galleryCard img").forEach(function (image) {
    image.addEventListener("click", function () {
        const popup = document.createElement("div");
        popup.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100vh;background:rgba(0,0,0,.9);display:flex;justify-content:center;align-items:center;z-index:9999;cursor:pointer;";
        const img = document.createElement("img");
        img.src = this.src;
        img.alt = this.alt || "Gallery image";
        img.style.maxWidth = "85%";
        img.style.maxHeight = "85%";
        img.style.borderRadius = "15px";
        popup.appendChild(img);
        popup.onclick = function () { popup.remove(); };
        document.body.appendChild(popup);
    });
});

window.addEventListener("scroll", function () {
    const nav = document.querySelector("nav");
    if (nav) {
        nav.style.boxShadow = window.scrollY > 50 ? "0 3px 15px rgba(255,0,0,.3)" : "none";
    }

    const progressBar = document.querySelector(".progressBar");
    if (progressBar) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
        progressBar.style.width = progress + "%";
    }
});

const loader = document.querySelector(".loader");
if (loader) {
    window.addEventListener("load", function () {
        setTimeout(function () {
            loader.style.opacity = "0";
            setTimeout(function () {
                loader.style.display = "none";
            }, 1000);
        }, 800);
    });
}

document.querySelectorAll(".packageCard button").forEach(function (btn) {
    btn.addEventListener("click", function () {
        const packageName = this.closest(".packageCard")?.querySelector("h3")?.textContent || "Package";
        window.location.href = "contact.html?package=" + encodeURIComponent(packageName);
    });
});
