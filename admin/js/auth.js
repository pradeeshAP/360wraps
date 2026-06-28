// Login Page

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function (e) {

        e.preventDefault();

        const username = document
            .getElementById("username")
            .value
            .trim();

        const password = document
            .getElementById("password")
            .value
            .trim();

        const errorMessage =
            document.getElementById("errorMessage");

        const adminEmail = "pradeeyo15@gmail.com";
        const adminPassword = "Yogesh@tn74";

        if (
            username === adminEmail &&
            password === adminPassword
        ) {

            sessionStorage.setItem(
                "adminLoggedIn",
                "true"
            );

            window.location.href = "dashboard.html";

        } else {

            errorMessage.innerText =
                "Invalid email or password";

        }

    });

}



// Logout Function

function logout() {

    sessionStorage.removeItem("adminLoggedIn");

    const confirmLogout = confirm(
        "Logged out successfully.\n\nDo you want to go to the Home Page?"
    );

    if (confirmLogout) {

        window.location.href = "../index.html";

    } else {

        window.location.href = "login.html";

    }

}