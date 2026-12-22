
const requestsList = document.getElementById("requestsList");

const API_URL = "/api/requests";
const token = sessionStorage.getItem("adminToken");

// Проверка авторизации
if (!token) {
    window.location.href = "/login.html";
}

// Выполнение запросов к API
async function authorizedFetch(url, options = {}) {
    return fetch(url, {
        ...options,
        headers: {
            ...(options.headers || {}),
            "Authorization": `Bearer ${token}`
        }
    });
}

// Защита от HTML-вставок
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Загрузка заявок
async function loadRequests() {
    if (!requestsList) return;

    requestsList.innerHTML = "<p>Загрузка заявок...</p>";

    try {
        const response = await authorizedFetch(API_URL);

        if (!response.ok) {
            throw new Error("Ошибка загрузки заявок");
        }

        const requests = await response.json();

        if (requests.length === 0) {
            requestsList.innerHTML = "<p>Заявок пока нет.</p>";
            return;
        }

        requestsList.innerHTML = requests.map(request => `
            <div class="request-card">
                <h3>Заявка №${Number(request.id)}</h3>

                <p><strong>Имя:</strong> ${escapeHTML(request.name)}</p>
                <p><strong>Email:</strong> ${escapeHTML(request.email)}</p>
                <p><strong>Телефон:</strong> ${escapeHTML(request.phone)}</p>
                <p><strong>Тип сайта:</strong> ${escapeHTML(request.site_type)}</p>
                <p><strong>Описание:</strong> ${escapeHTML(request.description)}</p>

                <div class="request-actions">
                    <button type="button"
                        class="edit-button"
                        data-action="edit"
                        data-id="${Number(request.id)}">
                        Редактировать
                    </button>

                    <button type="button"
                        class="delete-button"
                        data-action="delete"
                        data-id="${Number(request.id)}">
                        Удалить
                    </button>
                </div>
            </div>
        `).join("");

    } catch (error) {
        requestsList.innerHTML =
            "<p>Не удалось загрузить заявки.</p>";

        console.error(error);
    }
}

// Обработка нажатий на кнопки
requestsList.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);

    if (button.dataset.action === "edit") {
        editRequest(id);
    }

    if (button.dataset.action === "delete") {
        deleteRequest(id);
    }
});

// Редактирование заявки
async function editRequest(id) {
    try {
        const response = await authorizedFetch(API_URL);

        if (!response.ok) {
            throw new Error("Не удалось получить заявки");
        }

        const requests = await response.json();

        const request = requests.find(item =>
            Number(item.id) === Number(id)
        );

        if (!request) {
            alert("Заявка не найдена");
            return;
        }

        const name = prompt("Введите имя:", request.name);
        if (name === null) return;

        const email = prompt("Введите email:", request.email);
        if (email === null) return;

        const phone = prompt("Введите телефон:", request.phone);
        if (phone === null) return;

        const siteType = prompt(
            "Введите тип сайта:",
            request.site_type
        );
        if (siteType === null) return;

        const description = prompt(
            "Введите описание:",
            request.description
        );
        if (description === null) return;

        if (
            !name.trim() ||
            !email.trim() ||
            !phone.trim() ||
            !siteType.trim() ||
            !description.trim()
        ) {
            alert("Все поля должны быть заполнены!");
            return;
        }

        const updateResponse = await authorizedFetch(
            `${API_URL}/${id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim(),
                    phone: phone.trim(),
                    site_type: siteType.trim(),
                    description: description.trim()
                })
            }
        );

        if (!updateResponse.ok) {
            const errorData = await updateResponse.json();
            throw new Error(errorData.detail || "Ошибка редактирования");
        }

        alert("Заявка успешно обновлена!");

        await loadRequests();

    } catch (error) {
        console.error(error);
        alert("Не удалось изменить заявку: " + error.message);
    }
}

// Удаление заявки
async function deleteRequest(id) {
    if (!confirm("Вы действительно хотите удалить эту заявку?")) {
        return;
    }

    try {
        const response = await authorizedFetch(
            `${API_URL}/${id}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Ошибка удаления");
        }

        alert("Заявка успешно удалена!");

        await loadRequests();

    } catch (error) {
        console.error(error);
        alert("Не удалось удалить заявку.");
    }
}

// Выход из аккаунта
function logout() {
    sessionStorage.removeItem("adminToken");
    window.location.href = "/login.html";
}

// Первоначальная загрузка
if (token) {
    loadRequests();
}
