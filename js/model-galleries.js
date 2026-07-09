/**
 * Stores which model was clicked (by real UUID + vehicle type, looked up
 * from the live Bike/Car Brand API — no hardcoded registry) and navigates
 * to the gallery page, where js/gallery.js reads these sessionStorage keys
 * and queries the Gallery API filtered by that exact bikeModelId/carModelId.
 * Called from js/content/vehicles.js's delegated click handler on
 * bikes.html/cars.html's brand cards.
 */
function openModelGallery(modelId, modelType, label) {
    sessionStorage.setItem("galleryModelId", modelId);
    sessionStorage.setItem("galleryModelType", modelType);
    if (label) sessionStorage.setItem("galleryModelLabel", label);

    var reduced = window.MOTION && window.MOTION.reducedMotion;
    if (reduced) {
        window.location.href = "gallery.html";
        return;
    }

    var overlay = document.createElement("div");
    overlay.style.cssText = "position:fixed;inset:0;background:#000;opacity:0;z-index:999999;" +
        "pointer-events:none;transition:opacity .4s ease;";
    document.body.appendChild(overlay);
    requestAnimationFrame(function () { overlay.style.opacity = "1"; });

    setTimeout(function () {
        window.location.href = "gallery.html";
    }, 380);
}
