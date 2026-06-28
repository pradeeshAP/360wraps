function validateForm() {
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const message = document.getElementById('message').value.trim();
    const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;
    const phonePattern = /^[0-9]{10}$/;

    if (name === '') { alert('Enter your name'); return false; }
    if (!email.match(emailPattern)) { alert('Enter valid email'); return false; }
    if (!phone.match(phonePattern)) { alert('Enter valid mobile number'); return false; }
    if (message.length < 10) { alert('Enter more details'); return false; }
    alert('Enquiry submitted successfully');
    return false;
}
