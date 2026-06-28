const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
        navLinks.classList.toggle("active");
        menuToggle.setAttribute(
            "aria-expanded",
            navLinks.classList.contains("active") ? "true" : "false"
        );
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            navLinks.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

const currentPage = window.location.pathname.split("/").pop() || "index.html";
document.querySelectorAll("#navLinks a, nav ul a").forEach(function (link) {
    const href = link.getAttribute("href");
    if (href === currentPage || (currentPage === "" && href === "index.html")) {
        link.classList.add("active");
    }
});
