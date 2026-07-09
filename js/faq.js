function initFaqAccordion() {
    const faqItems = document.querySelectorAll(".faqItem");

    faqItems.forEach(item => {
        const question = item.querySelector(".faqQuestion");
        if (!question || question.dataset.faqBound) return;
        question.dataset.faqBound = "1";

        question.addEventListener("click", () => {
            document.querySelectorAll(".faqItem").forEach(f => {
                f.classList.remove("activeFaq");
            });
            item.classList.add("activeFaq");
        });
    });
}

window.initFaqAccordion = initFaqAccordion;

document.addEventListener("DOMContentLoaded", initFaqAccordion);
