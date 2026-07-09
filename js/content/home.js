/**
 * index.html content loader — 100% API-driven: every list section uses
 * SiteContent.renderSection/renderRows for a skeleton -> success/empty/error
 * (with retry) lifecycle, and single fixed elements (founder portrait,
 * stats counter, contact boxes) are updated by attribute/text mutation in
 * place so motion bindings on them keep working untouched.
 */
(function () {
    "use strict";

    var api = window.SiteAPI;
    var content = window.SiteContent;
    if (!api) return;

    var esc = api.escapeHtml;

    var SERVICE_ICONS = ["fa-shield-halved", "fa-layer-group", "fa-bolt", "fa-droplet", "fa-spray-can", "fa-soap"];
    var GENERIC_PROJECT_BLURB = "Premium transformation completed with precision installation and meticulous attention to detail.";

    function renderHero(slides) {
        if (!slides || !slides.length) return;
        window.startHeroSlider && window.startHeroSlider(slides.map(function (s) { return s.image; }).filter(Boolean));
    }

    function renderFounder(founder) {
        if (!founder) return;
        var bioEl = document.querySelector(".founderLeft p");
        if (bioEl && founder.bio) bioEl.textContent = founder.bio;

        var img = document.querySelector(".founderPortrait img");
        if (img && founder.image) {
            img.setAttribute("src", founder.image);
            img.setAttribute("alt", "Founder " + founder.name);
        }

        var nameEl = document.querySelector(".founderName");
        if (nameEl && founder.name) {
            var underline = nameEl.querySelector(".signatureUnderline");
            nameEl.textContent = founder.name + " ";
            if (underline) nameEl.appendChild(underline);
        }

        var titleEl = document.querySelector(".founderRight > span");
        if (titleEl && founder.title) titleEl.textContent = founder.title;

        var socialLinks = document.querySelectorAll(".founderRight .socialIcons a");
        var byIcon = { "fa-facebook-f": founder.facebook, "fa-youtube": founder.youtube, "fa-linkedin-in": founder.linkedin, "fa-instagram": founder.instagram };
        socialLinks.forEach(function (a) {
            var icon = a.querySelector("i");
            if (!icon) return;
            var cls = Object.keys(byIcon).filter(function (c) { return icon.classList.contains(c); })[0];
            var url = cls && byIcon[cls];
            if (url) a.setAttribute("href", url);
        });
    }

    function renderFounderFeatures(features) {
        var container = document.querySelector(".founderFeatures");
        if (!container) return;
        container.innerHTML = features.map(function (f) {
            return '<div class="feature"><h3>' + esc(f.title) + "</h3><p>" + esc(f.description) + "</p></div>";
        }).join("");
    }

    function renderServices(services) {
        var grid = document.querySelector(".serviceGrid3D");
        if (!grid) return;
        grid.innerHTML = services.map(function (s, i) {
            return (
                '<div class="serviceCard3D" data-tilt data-tilt-max="9">' +
                '<span class="tiltGlow"></span>' +
                '<div class="serviceCardMedia"><img src="' + esc(s.image) + '" alt="' + esc(s.name) + '" loading="lazy" decoding="async"></div>' +
                '<div class="serviceCardBody">' +
                '<i class="fa-solid ' + SERVICE_ICONS[i % SERVICE_ICONS.length] + '"></i>' +
                '<h3>' + esc(s.name) + '</h3>' +
                '<p>' + esc(s.description) + '</p>' +
                '</div></div>'
            );
        }).join("");
    }

    function formatPrice(price, currency) {
        var symbol = currency === "INR" || !currency ? "₹" : currency + " ";
        return symbol + Number(price || 0).toLocaleString("en-IN");
    }

    function renderPackages(packages) {
        var container = document.querySelector(".packageContainer");
        if (!container) return;
        var sorted = packages.slice().sort(function (a, b) { return (a.price || 0) - (b.price || 0); });

        container.innerHTML = sorted.map(function (p) {
            return (
                '<div class="packageCard' + (p.popular ? " featured" : "") + '" data-tilt data-tilt-max="6">' +
                '<span class="tiltGlow"></span>' +
                (p.popular ? '<span class="popular">MOST POPULAR</span>' : "") +
                "<h3>" + esc(p.name) + "</h3>" +
                '<p class="packagePrice">' + formatPrice(p.price, p.currency) + "</p>" +
                "<ul>" + (p.features || []).map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" +
                "<button type=\"button\">Choose Package</button>" +
                "</div>"
            );
        }).join("");
    }

    function splitCaption(caption) {
        if (!caption) return { eyebrow: "", title: "Featured Project" };
        var parts = caption.split(/\s+—\s+/);
        if (parts.length >= 2) return { eyebrow: parts[0], title: parts.slice(1).join(" — ") };
        return { eyebrow: "", title: caption };
    }

    function renderFeaturedProjects(images) {
        var section = document.querySelector(".projectsSection");
        if (!section) return;
        var rows = images.slice(0, 3);
        var markup = rows.map(function (img, i) {
            var parts = splitCaption(img.title);
            return (
                '<div class="projectRow' + (i % 2 === 1 ? " reverse" : "") + '">' +
                '<div class="projectImage" data-speed="0.14"><img src="' + esc(img.afterImage) + '" alt="' + esc(img.title || "Featured project") + '" loading="lazy" decoding="async"></div>' +
                '<div class="projectContent" data-speed="-0.06">' +
                (parts.eyebrow ? "<span>" + esc(parts.eyebrow) + "</span>" : "") +
                "<h2>" + esc(parts.title) + "</h2>" +
                "<p>" + esc(GENERIC_PROJECT_BLURB) + "</p>" +
                '<a href="gallery.html">Explore Project →</a>' +
                "</div></div>"
            );
        }).join("");
        section.insertAdjacentHTML("beforeend", markup);
    }

    function renderStat(statEl, value) {
        if (!statEl || value === undefined || value === null) return;
        statEl.dataset.count = value;
        statEl.textContent = Number(value).toLocaleString("en-IN") + (statEl.dataset.suffix || "+");
    }

    function renderStatistics(stats) {
        if (!stats) return;
        renderStat(document.querySelector(".whyLeft h1[data-count]"), stats.vehiclesProtected);
    }

    function renderWhyChooseItems(items) {
        var container = document.querySelector(".whyRight");
        if (!container) return;
        container.innerHTML = items.map(function (item, i) {
            return (
                '<div class="whyItem"><div class="number">' + String(i + 1).padStart(2, "0") + "</div>" +
                "<div><h3>" + esc(item.title) + "</h3><p>" + esc(item.description) + "</p></div></div>"
            );
        }).join("");
    }

    function renderPartnerLogos(logos) {
        var container = document.getElementById("partnerMarquees");
        if (!container) return;

        var withLogos = logos.filter(function (logo) { return logo.logo; });
        if (!withLogos.length) { container.innerHTML = ""; return; }

        var imgs = withLogos.concat(withLogos).map(function (logo) {
            return '<img src="' + esc(logo.logo) + '" alt="' + esc(logo.name) + ' logo" loading="lazy" decoding="async">';
        }).join("");
        container.innerHTML = '<div class="marquee"><div class="marqueeTrack">' + imgs + "</div></div>";
    }

    function starString(rating) {
        var r = Math.max(0, Math.min(5, Number(rating) || 5));
        return "★".repeat(r) + "☆".repeat(5 - r);
    }

    function renderTestimonials(list) {
        var track = document.querySelector(".testimonialTrack");
        if (!track) return;
        track.innerHTML = list.map(function (t, i) {
            return (
                '<div class="testimonialCard' + (i === 0 ? " activeCard" : "") + '">' +
                '<div class="stars">' + starString(t.rating) + "</div>" +
                "<p>" + esc(t.text) + "</p>" +
                '<div class="clientInfo">' +
                (t.image ? '<img src="' + esc(t.image) + '" alt="' + esc(t.name) + ", " + esc(t.role) + '" loading="lazy" decoding="async">' : "") +
                "<div><h3>" + esc(t.name) + "</h3><span>" + esc(t.role) + "</span></div>" +
                "</div></div>"
            );
        }).join("");
        window.initTestimonialCarousel && window.initTestimonialCarousel();
    }

    function openBlogModal(blog) {
        var old = document.getElementById("blogModal");
        if (old) old.remove();

        var contentHtml = blog.content
            ? '<div class="blogModalContent">' + blog.content + "</div>"
            : '<div class="blogModalContent"><p style="color:#888">Full article coming soon.</p></div>';

        var modal = document.createElement("div");
        modal.id = "blogModal";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.innerHTML =
            '<div class="blogModalBackdrop"></div>' +
            '<div class="blogModalCard">' +
            '<button class="blogModalClose" aria-label="Close article">&#x2715;</button>' +
            (blog.image ? '<div class="blogModalHero"><img src="' + esc(blog.image) + '" alt="' + esc(blog.title) + '"></div>' : "") +
            '<div class="blogModalBody">' +
            (blog.category ? '<span class="blogModalCat">' + esc(blog.category.name) + "</span>" : "") +
            "<h2>" + esc(blog.title) + "</h2>" +
            (blog.readTime ? '<p class="blogModalMeta">' + esc(blog.readTime) + "</p>" : "") +
            contentHtml +
            "</div></div>";

        document.body.appendChild(modal);
        requestAnimationFrame(function () { modal.classList.add("blogModalOpen"); });
        document.body.style.overflow = "hidden";

        function close() {
            modal.classList.remove("blogModalOpen");
            document.body.style.overflow = "";
            setTimeout(function () { if (modal.parentNode) modal.remove(); }, 350);
        }

        modal.querySelector(".blogModalClose").addEventListener("click", close);
        modal.querySelector(".blogModalBackdrop").addEventListener("click", close);
        var escHandler = function (e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", escHandler); } };
        document.addEventListener("keydown", escHandler);
    }

    function renderBlogs(blogs) {
        var container = document.querySelector(".blogContainer");
        if (!container) return;
        var featured = blogs.filter(function (b) { return b.isFeatured; })[0] || blogs[0];
        var rest = blogs.filter(function (b) { return b.id !== featured.id; }).slice(0, 2);

        var featuredHtml =
            '<div class="featuredBlog" data-speed="0.08" role="button" tabindex="0" style="cursor:pointer" data-blog-idx="0">' +
            '<img src="' + esc(featured.image) + '" alt="' + esc(featured.title) + '" loading="lazy" decoding="async">' +
            '<div class="blogOverlay">' +
            (featured.category ? "<span>" + esc(featured.category.name) + "</span>" : "<span></span>") +
            "<h2>" + esc(featured.title) + "</h2>" +
            "<p>" + esc(featured.readTime) + ' &nbsp;·&nbsp; <u>Read Article →</u></p>' +
            "</div></div>";

        var sideHtml =
            '<div class="sideBlogs">' +
            rest.map(function (b, i) {
                return (
                    '<div class="smallBlog" role="button" tabindex="0" style="cursor:pointer" data-blog-idx="' + (i + 1) + '">' +
                    '<img src="' + esc(b.image) + '" alt="' + esc(b.title) + '" loading="lazy" decoding="async">' +
                    "<div>" +
                    (b.category ? "<span>" + esc(b.category.name) + "</span>" : "<span></span>") +
                    "<h3>" + esc(b.title) + "</h3>" +
                    '<p style="color:#e33;font-size:13px;margin-top:6px">Read Article →</p>' +
                    "</div></div>"
                );
            }).join("") +
            "</div>";

        container.innerHTML = featuredHtml + sideHtml;

        var allBlogs = [featured].concat(rest);
        container.querySelectorAll("[data-blog-idx]").forEach(function (el) {
            function open() { openBlogModal(allBlogs[parseInt(el.dataset.blogIdx, 10)]); }
            el.addEventListener("click", open);
            el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
        });
    }

    function renderFaqs(faqs) {
        var faqRight = document.querySelector(".faqRight");
        if (!faqRight) return;
        faqRight.innerHTML = faqs.map(function (f, i) {
            return (
                '<div class="faqItem' + (i === 0 ? " activeFaq" : "") + '">' +
                '<div class="faqQuestion"><span>' + String(i + 1).padStart(2, "0") + "</span><h3>" + esc(f.question) + '</h3><i class="fa-solid fa-plus"></i></div>' +
                '<div class="faqAnswer">' + esc(f.answer) + "</div>" +
                "</div>"
            );
        }).join("");
        window.initFaqAccordion && window.initFaqAccordion();
    }

    function refreshMotion() {
        window.MOTION && window.MOTION.refreshTilt && window.MOTION.refreshTilt();
        window.MOTION && window.MOTION.refreshParallax && window.MOTION.refreshParallax();
        window.MOTION && window.MOTION.refreshReveal && window.MOTION.refreshReveal();
    }

    async function init() {
        // Hero overlay copy (headline/eyebrow/CTA) is fixed brand identity,
        // not admin content, so it never depends on a fetch — reveal it
        // right away rather than waiting on the hero-scene.js timeout.
        window.MOTION && window.MOTION.revealHero && window.MOTION.revealHero();

        var singletonSections = {
            hero: document.querySelector(".hero"),
            founder: document.querySelector(".founderSection"),
            why: document.querySelector(".whyLeft")
        };
        Object.keys(singletonSections).forEach(function (key) {
            if (singletonSections[key]) singletonSections[key].classList.add("dataLoading");
        });

        var singletons = await Promise.all([api.heroSlides(), api.founder(), api.siteStatistics()]);
        Object.keys(singletonSections).forEach(function (key) {
            if (singletonSections[key]) singletonSections[key].classList.remove("dataLoading");
        });
        renderHero(singletons[0].data);
        renderFounder(singletons[1].data);
        renderStatistics(singletons[2].data);

        await Promise.all([
            content.renderSection(document.querySelector(".founderFeatures"), api.founderFeatures, renderFounderFeatures, { emptyMessage: "No highlights to show yet." }),
            content.renderSection(document.querySelector(".serviceGrid3D"), api.services, renderServices, { emptyMessage: "Services coming soon." }),
            content.renderSection(document.querySelector(".packageContainer"), api.packages, renderPackages, { emptyMessage: "Packages coming soon." }),
            content.renderRows(document.querySelector(".projectsSection"), ".projectRow", function () { return api.galleryImages({ isFeatured: true, limit: 3 }); }, renderFeaturedProjects, { emptyMessage: "No featured projects yet." }),
            content.renderSection(document.querySelector(".whyRight"), api.whyChooseItems, renderWhyChooseItems, { emptyMessage: "Coming soon." }),
            content.renderSection(document.getElementById("partnerMarquees"), api.partnerLogos, renderPartnerLogos, { skeleton: content.skeletonBlocks(1, 80), emptyMessage: "" }),
            content.renderSection(document.querySelector(".testimonialTrack"), api.testimonials, renderTestimonials, { emptyMessage: "No testimonials yet." }),
            content.renderSection(document.querySelector(".blogContainer"), api.blogs, renderBlogs, { emptyMessage: "No blog posts yet." }),
            content.renderSection(document.querySelector(".faqRight"), api.faqs, renderFaqs, { emptyMessage: "No FAQs yet." })
        ]);

        var contactSocial = await Promise.all([api.contactInfo(), api.socialMedia(), api.services(), api.websiteSettings()]);
        if (contactSocial[0].data) content.wireContactInfo(contactSocial[0].data);
        if (contactSocial[1].data.length) {
            content.wireSocialIcons(document.querySelector(".founderRight .socialIcons"), contactSocial[1].data);
            content.wireSocialIcons(document.querySelector(".footerSocial"), contactSocial[1].data);
        }
        content.wireFooterServices(contactSocial[2].data);
        content.wireFooterCopyright(contactSocial[3].data);

        refreshMotion();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
