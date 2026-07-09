// Login Page

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const errorMessage = document.getElementById("errorMessage");
    errorMessage.innerText = "";

    try {
      await API.login(username, password);
      window.location.href = "dashboard.html";
    } catch (err) {
      errorMessage.innerText = err.message || "Invalid email or password";
    }
  });
}

// Logout Function

function logout() {
  API.logout().finally(async () => {
    if (window.CMS) {
      const goHome = await CMS.confirm("Logged out successfully. Do you want to go to the home page?", {
        title: "Logged out",
        confirmText: "Go to home page",
        cancelText: "Back to login",
        danger: false,
      });
      window.location.href = goHome ? "../index.html" : "login.html";
    } else {
      window.location.href = "login.html";
    }
  });
}

// Page guard — every admin page except the login/forgot-password screens
// requires a valid session. A session is just the httpOnly refresh cookie;
// this mints a fresh access token from it (or redirects to login if there
// isn't one / it's expired). Runs immediately on script load, before the
// rest of the page's own JS executes.
(async function guard() {
  const PUBLIC_PAGES = ["login.html", "forgot-password.html"];
  const page = window.location.pathname.split("/").pop() || "login.html";

  if (PUBLIC_PAGES.includes(page)) return;

  const ok = await API.ensureSession();
  if (!ok) {
    window.location.href = "login.html";
  }
})();
