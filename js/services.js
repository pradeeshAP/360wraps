const panels = document.querySelectorAll(".panel");

panels.forEach(panel => {

    panel.addEventListener("mouseenter", () => {

        panels.forEach(item => {

            item.classList.remove("active");

        });

        panel.classList.add("active");

    });

});