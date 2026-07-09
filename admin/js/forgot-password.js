document.addEventListener("DOMContentLoaded", () => {
  const requestForm = document.getElementById("requestResetForm");
  const resetForm = document.getElementById("resetForm");
  const message = document.getElementById("formMessage");
  if (!requestForm || !resetForm) return;

  requestForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim();
    const btn = requestForm.querySelector("button");
    btn.disabled = true;

    try {
      await API.request("/auth/forgot-password", { method: "POST", body: { email }, auth: false });
      message.textContent = "If that email is registered, a reset link has been sent. Enter the token from that email below.";
      requestForm.style.display = "none";
      resetForm.style.display = "block";
      CMS.toast("Reset instructions sent if the account exists.", "success");
    } catch (err) {
      CMS.toast(err.message, "error");
    } finally {
      btn.disabled = false;
    }
  });

  resetForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const token = document.getElementById("resetToken").value.trim();
    const newPassword = document.getElementById("newPassword").value;
    const btn = resetForm.querySelector("button");
    btn.disabled = true;

    try {
      await API.request("/auth/reset-password", { method: "POST", body: { token, newPassword }, auth: false });
      CMS.toast("Password reset successfully. Please log in.", "success");
      setTimeout(() => (window.location.href = "login.html"), 1500);
    } catch (err) {
      CMS.toast(err.message, "error");
    } finally {
      btn.disabled = false;
    }
  });
});
