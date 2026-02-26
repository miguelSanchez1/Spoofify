(function () {
    var KEY = "spoofytunes-theme";
    var root = document.documentElement;

    function getTheme() {
        return localStorage.getItem(KEY) || "light";
    }

    function setTheme(theme) {
        root.setAttribute("data-theme", theme);
        localStorage.setItem(KEY, theme);
        var btn = document.getElementById("themeToggle");
        if (btn) btn.textContent = theme === "dark" ? "Light mode" : "Dark mode";
    }

    function toggleTheme() {
        setTheme(getTheme() === "dark" ? "light" : "dark");
    }

    setTheme(getTheme());
    var btn = document.getElementById("themeToggle");
    if (btn) btn.addEventListener("click", toggleTheme);
})();
