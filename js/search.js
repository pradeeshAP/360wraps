const searchInput = document.getElementById("siteSearch");

if (searchInput) {
    searchInput.addEventListener("input", function () {
        const query = this.value.toLowerCase().trim();
        document.querySelectorAll("[data-search]").forEach(function (item) {
            const text = item.textContent.toLowerCase();
            item.style.display = !query || text.includes(query) ? "" : "none";
        });
    });
}
