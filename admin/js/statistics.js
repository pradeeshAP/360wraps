document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("statisticsRoot");
  if (!root) return;

  new CMS.SingletonForm({
    container: root,
    resource: "/site-statistics",
    formFields: [
      { name: "vehiclesProtected", label: "Vehicles Protected", type: "number", min: 0 },
      { name: "yearsExperience", label: "Years Experience", type: "number", min: 0 },
      { name: "happyClients", label: "Happy Clients", type: "number", min: 0 },
      { name: "projectsCompleted", label: "Projects Completed", type: "number", min: 0 },
    ],
  }).init();
});
