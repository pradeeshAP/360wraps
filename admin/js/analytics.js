document.addEventListener("DOMContentLoaded", async () => {
  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.innerText = value;
  };

  try {
    const [leads, enquiries] = await Promise.all([API.request("/leads?limit=1"), API.request("/enquiries?limit=1")]);
    set("leadsStat", leads.total);
    set("enquiriesStat", enquiries.total);
  } catch (err) {
    console.error("Analytics load failed:", err);
  }
});
