document.addEventListener("DOMContentLoaded", async () => {
  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.innerText = value;
  };

  try {
    const [gallery, services, blogs, testimonials, leads] = await Promise.all([
      API.request("/gallery-images?limit=1"),
      API.request("/services?limit=1"),
      API.request("/blogs?limit=1"),
      API.request("/testimonials?limit=1"),
      API.request("/leads?limit=5"),
    ]);

    set("galleryCount", gallery.total);
    set("serviceCount", services.total);
    set("blogCount", blogs.total);
    set("testimonialCount", testimonials.total);
    set("leadCount", leads.total);
    set("visitorCount", "—");

    renderActivity(leads.data);
  } catch (err) {
    console.error("Dashboard load failed:", err);
  }
});

function renderActivity(leads) {
  const tbody = document.getElementById("activityBody");
  if (!tbody) return;

  if (!leads.length) {
    tbody.innerHTML = `<tr><td colspan="3">No recent activity yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = leads
    .map(
      (lead) => `
        <tr>
          <td>Lead</td>
          <td>${API.escapeHtml(lead.name)} — ${API.escapeHtml(lead.message).slice(0, 60)}</td>
          <td>${new Date(lead.createdAt).toLocaleDateString()}</td>
        </tr>`
    )
    .join("");
}
