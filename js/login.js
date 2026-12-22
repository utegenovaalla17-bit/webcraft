
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    loginMessage.textContent = "Выполняется вход...";

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            loginMessage.textContent = data.detail || "Ошибка входа";
            return;
        }

        sessionStorage.setItem("adminToken", data.token);

        window.location.href = "/admin.html";

    } catch (error) {
        console.error(error);
        loginMessage.textContent = "Ошибка подключения к серверу";
    }
});
