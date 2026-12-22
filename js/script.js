// Находим форму
const requestForm = document.getElementById("requestForm");

// Находим место для сообщения
const formMessage = document.getElementById("formMessage");

// Проверяем наличие формы
if (requestForm && formMessage) {

    requestForm.addEventListener("submit", async function(event) {

        // Отменяем стандартную отправку формы
        event.preventDefault();

        // Получаем данные из полей
        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const siteType = document.getElementById("siteType").value;
        const description = document.getElementById("description").value.trim();

        // Проверяем заполнение
        if (!name || !email || !phone || !siteType || !description) {
            formMessage.textContent = "Заполните все обязательные поля.";
            formMessage.style.color = "#DC2626";
            return;
        }

        // Отправляем заявку на сервер
        try {
            const response = await fetch("http://127.0.0.1:8000/api/requests", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    phone: phone,
                    site_type: siteType,
                    description: description
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error("Не удалось сохранить заявку");
            }

            // Показываем результат
            formMessage.textContent =
                "Спасибо, " + name + "! Ваша заявка сохранена.";

            formMessage.style.color = "#16A34A";

            // Очищаем форму
            requestForm.reset();

        } catch (error) {

            formMessage.textContent =
                "Ошибка отправки. Проверьте, запущен ли сервер.";

            formMessage.style.color = "#DC2626";

            console.error(error);
        }

    });

}