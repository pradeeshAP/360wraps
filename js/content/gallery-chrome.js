/**
 * gallery.html has no business-content sections of its own (that's
 * js/gallery.js's job) beyond the sitewide chrome every other page wires:
 * the floating WhatsApp button and the footer copyright line. Both were
 * previously hardcoded here since this page never loaded js/content/shared.js.
 */
(function () {
    "use strict";

    var api = window.SiteAPI;
    var content = window.SiteContent;
    if (!api || !content) return;

    async function init() {
        var results = await Promise.all([api.contactInfo(), api.websiteSettings()]);
        if (results[0].data) content.wireContactInfo(results[0].data);
        content.wireFooterCopyright(results[1].data);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
