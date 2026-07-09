/**
 * contact.html content loader — wires live ContactInfo/SocialMedia into
 * the existing static markup (info boxes, map, footer, whatsapp
 * button/links). The form itself is handled by js/validation.js.
 */
(function () {
    "use strict";

    var api = window.SiteAPI;
    var content = window.SiteContent;
    if (!api) return;

    async function init() {
        var results = await Promise.all([api.contactInfo(), api.socialMedia(), api.services(), api.websiteSettings()]);

        if (results[0].data) content.wireContactInfo(results[0].data);
        if (results[1].data.length) content.wireSocialIcons(document.querySelector(".footerSocial"), results[1].data);
        content.wireFooterServices(results[2].data);
        content.wireFooterCopyright(results[3].data);

        window.MOTION && window.MOTION.refreshReveal && window.MOTION.refreshReveal();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
