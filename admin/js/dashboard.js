document.addEventListener("DOMContentLoaded", () => {

    const dashboardData = {
        gallery: 128,
        services: 9,
        blogs: 6,
        testimonials: 42,
        leads: 17,
        visitors: 1560
    };

    document.getElementById("galleryCount").innerText = dashboardData.gallery;
    document.getElementById("serviceCount").innerText = dashboardData.services;
    document.getElementById("blogCount").innerText = dashboardData.blogs;
    document.getElementById("testimonialCount").innerText = dashboardData.testimonials;
    document.getElementById("leadCount").innerText = dashboardData.leads;
    document.getElementById("visitorCount").innerText = dashboardData.visitors;

});