document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var messageEl = document.getElementById("formMessage");
    messageEl.textContent = "";
    messageEl.className = "form-message";

    var email = document.getElementById("email").value.trim();
    var password = document.getElementById("password").value;
    if (!email || !password) {
        messageEl.textContent = "Email and password are required.";
        messageEl.classList.add("error");
        return;
    }

    fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password }),
    })
        .then(function (res) { return res.json().then(function (data) { return { status: res.status, data: data }; }); })
        .then(function (result) {
            if (result.status === 200 && result.data.ok) {
                window.location.href = "/";
            } else {
                messageEl.textContent = result.data.message || "Invalid email or password.";
                messageEl.classList.add("error");
            }
        })
        .catch(function () {
            messageEl.textContent = "Network error. Try again.";
            messageEl.classList.add("error");
        });
});
