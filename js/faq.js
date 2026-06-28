const faqItems =
    document.querySelectorAll(".faqItem");

faqItems.forEach(item => {

    item.querySelector(".faqQuestion")
        .addEventListener("click", () => {

            faqItems.forEach(f => {

                f.classList.remove("activeFaq");

            });

            item.classList.add("activeFaq");

        });

});