function setFormMessage(form, text, type) {
    var msgEl = form.querySelector(".formMessage");
    if (!msgEl) {
        msgEl = document.createElement("p");
        msgEl.className = "formMessage";
        form.appendChild(msgEl);
    }
    msgEl.textContent = text;
    msgEl.classList.remove("formMessageError", "formMessageSuccess");
    if (text) msgEl.classList.add(type === "error" ? "formMessageError" : "formMessageSuccess");
}

function validateForm() {
    var form = document.querySelector(".contactForm");
    var name = document.getElementById("name").value.trim();
    var email = document.getElementById("email").value.trim();
    var phone = document.getElementById("phone").value.trim();
    var message = document.getElementById("message").value.trim();
    var vehicleSelect = document.getElementById("vehicle");
    var serviceSelect = document.getElementById("service");
    var emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/i;
    var phonePattern = /^[0-9]{10}$/;

    if (name === "") { setFormMessage(form, "Please enter your name.", "error"); return false; }
    if (!email.match(emailPattern)) { setFormMessage(form, "Please enter a valid email address.", "error"); return false; }
    if (!phone.match(phonePattern)) { setFormMessage(form, "Please enter a valid 10-digit mobile number.", "error"); return false; }
    if (message.length < 10) { setFormMessage(form, "Please add a few more details to your message.", "error"); return false; }

    if (!window.SiteAPI) {
        setFormMessage(form, "Could not reach the server. Please call or WhatsApp us directly.", "error");
        return false;
    }

    var vehicleTypeMap = { car: "CAR", bike: "BIKE" };
    var selectedServiceOption = serviceSelect && serviceSelect.value ? serviceSelect.options[serviceSelect.selectedIndex] : null;

    var submitBtn = form.querySelector('button[type="submit"]');
    var originalLabel = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
    }
    setFormMessage(form, "", "success");

    window.SiteAPI.submitLead({
        name: name,
        email: email,
        phone: phone,
        message: message,
        vehicleType: vehicleSelect ? vehicleTypeMap[vehicleSelect.value] : undefined,
        serviceInterest: selectedServiceOption ? selectedServiceOption.textContent : undefined,
        source: "contact-page",
    })
        .then(function () {
            setFormMessage(form, "Thanks! Your enquiry has been sent — we'll get back to you within 24 hours.", "success");
            form.reset();
        })
        .catch(function (err) {
            setFormMessage(form, (err && err.message) || "Something went wrong. Please try again or WhatsApp us directly.", "error");
        })
        .finally(function () {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = originalLabel;
            }
        });

    return false;
}
