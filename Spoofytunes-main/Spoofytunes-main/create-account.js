document.getElementById("createAccountForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var messageEl = document.getElementById("formMessage");
    messageEl.textContent = "";
    messageEl.className = "form-message";

    var password = document.getElementById("password").value;
    var confirmPassword = document.getElementById("confirmPassword").value;
    if (password !== confirmPassword) {
        messageEl.textContent = "Passwords do not match.";
        messageEl.classList.add("error");
        return;
    }

    var username = document.getElementById("username").value.trim();
    var email = document.getElementById("email").value.trim();
    if (!username || !email) {
        messageEl.textContent = "Username and email are required.";
        messageEl.classList.add("error");
        return;
    }

    fetch("/api/create-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username, email: email, password: password }),
    })
        .then(function (res) { return res.json(); })
        .then(function (data) {
            if (data.ok) {
                window.location.href = "/";
            } else {
                messageEl.textContent = data.message || "Could not create account.";
                messageEl.classList.add("error");
            }
        })
        .catch(function () {
            messageEl.textContent = "Network error. Try again.";
            messageEl.classList.add("error");
        });
});
