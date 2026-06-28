const brandSlider =
    document.querySelector(".brandSlider");

const prevBrand =
    document.querySelector(".prevBrand");

const nextBrand =
    document.querySelector(".nextBrand");

if (brandSlider) {

    nextBrand.addEventListener("click", () => {

        brandSlider.scrollBy({

            left: 300,

            behavior: "smooth"

        });

    });


    prevBrand.addEventListener("click", () => {

        brandSlider.scrollBy({

            left: -300,

            behavior: "smooth"

        });

    });


    setInterval(() => {

        if (
            brandSlider.scrollLeft +
            brandSlider.clientWidth >=
            brandSlider.scrollWidth
        ) {

            brandSlider.scrollTo({

                left: 0,

                behavior: "smooth"

            });

        }

        else {

            brandSlider.scrollBy({

                left: 300,

                behavior: "smooth"

            });

        }

    }, 3000);

}