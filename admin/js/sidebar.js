// Shared sidebar nav, injected into <aside id="sidebar"></aside> on every
// admin page. Centralizing this avoids hand-duplicating the same <ul> of
// links across 20+ HTML files every time a module is added or renamed.
(function () {
  const NAV = [
    { href: "dashboard.html", label: "Dashboard" },
    { href: "hero-slides.html", label: "Home Hero" },
    { href: "home-extras.html", label: "Home Extras" },
    { href: "owner.html", label: "Founder" },
    { href: "about.html", label: "About Page" },
    { href: "services.html", label: "Services" },
    { href: "brands.html", label: "Bikes & Cars" },
    { href: "gallery.html", label: "Gallery" },
    { href: "testimonials.html", label: "Testimonials" },
    { href: "team.html", label: "Team" },
    { href: "blogs.html", label: "Blogs" },
    { href: "offers.html", label: "Offers" },
    { href: "packages.html", label: "Packages" },
    { href: "faq.html", label: "FAQ" },
    { href: "appointments.html", label: "Appointments" },
    { href: "enquiries.html", label: "Enquiries" },
    { href: "leads.html", label: "Leads" },
    { href: "statistics.html", label: "Site Statistics" },
    { href: "seo.html", label: "SEO" },
    { href: "settings.html", label: "Settings" },
    { href: "analytics.html", label: "Analytics" },
    { href: "audit-log.html", label: "Audit Log" },
  ];

  const host = document.getElementById("sidebar");
  if (!host) return;

  const page = window.location.pathname.split("/").pop() || "dashboard.html";

  host.innerHTML = `
    <div class="logo">360 WRAPS</div>
    <a href="../index.html" target="_blank" rel="noopener" class="sidebarViewSite" title="Open the live website in a new tab">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
      View Website
    </a>
    <ul>
      ${NAV.map((item) => `<li><a href="${item.href}" ${item.href === page ? 'class="cms-nav-active"' : ""}>${item.label}</a></li>`).join("")}
      <li><a href="#" onclick="logout()">Logout</a></li>
    </ul>
  `;
})();
