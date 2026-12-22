
from pathlib import Path

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database import engine, SessionLocal, Base
from models import Request


# Путь к основной папке проекта
BASE_DIR = Path(__file__).resolve().parent.parent

# Данные администратора
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "WebCraft2026!"

# Создание таблиц базы данных
Base.metadata.create_all(bind=engine)

# Создание приложения
app = FastAPI(
    title="WebCraft",
    description="Сервис для приёма заявок на веб-разработку",
    version="1.0.0"
)

# Настройка CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Модель данных для входа
class LoginData(BaseModel):
    username: str
    password: str


# Модель данных заявки
class RequestCreate(BaseModel):
    name: str
    email: str
    phone: str
    site_type: str
    description: str


# Подключение к базе данных
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Главная страница
@app.get("/")
def home():
    return FileResponse(BASE_DIR / "index.html")


# Страница входа
@app.get("/login.html")
def login_page():
    return FileResponse(BASE_DIR / "login.html")


# Панель администратора
@app.get("/admin.html")
def admin_page():
    return FileResponse(BASE_DIR / "admin.html")


# Страница отправки заявки
@app.get("/zayavka.html")
def request_page():
    return FileResponse(BASE_DIR / "zayavka.html")


# Страница услуг
@app.get("/uslugi.html")
def services_page():
    return FileResponse(BASE_DIR / "uslugi.html")


# Страница примеров оформления
@app.get("/primery.html")
def examples_page():
    return FileResponse(BASE_DIR / "primery.html")


# Авторизация администратора
@app.post("/api/login")
def login(data: LoginData):
    if (
        data.username != ADMIN_USERNAME
        or data.password != ADMIN_PASSWORD
    ):
        raise HTTPException(
            status_code=401,
            detail="Неверный логин или пароль"
        )

    return {
        "message": "Вход выполнен успешно",
        "token": "webcraft_admin_token"
    }


# Получение всех заявок
@app.get("/api/requests")
def get_requests(db: Session = Depends(get_db)):
    requests = db.query(Request).all()

    return [
        {
            "id": request.id,
            "name": request.name,
            "email": request.email,
            "phone": request.phone,
            "site_type": request.site_type,
            "description": request.description
        }
        for request in requests
    ]


# Создание новой заявки
@app.post("/api/requests")
def create_request(
    request: RequestCreate,
    db: Session = Depends(get_db)
):
    new_request = Request(
        name=request.name,
        email=request.email,
        phone=request.phone,
        site_type=request.site_type,
        description=request.description
    )

    db.add(new_request)
    db.commit()
    db.refresh(new_request)

    return {
        "message": "Заявка успешно отправлена!",
        "request_id": new_request.id
    }


# Редактирование заявки
@app.put("/api/requests/{request_id}")
def update_request(
    request_id: int,
    updated_data: RequestCreate,
    db: Session = Depends(get_db)
):
    request = db.query(Request).filter(
        Request.id == request_id
    ).first()

    if not request:
        raise HTTPException(
            status_code=404,
            detail="Заявка не найдена"
        )

    request.name = updated_data.name
    request.email = updated_data.email
    request.phone = updated_data.phone
    request.site_type = updated_data.site_type
    request.description = updated_data.description

    db.commit()
    db.refresh(request)

    return {
        "message": "Заявка успешно обновлена!"
    }


# Удаление заявки
@app.delete("/api/requests/{request_id}")
def delete_request(
    request_id: int,
    db: Session = Depends(get_db)
):
    request = db.query(Request).filter(
        Request.id == request_id
    ).first()

    if not request:
        raise HTTPException(
            status_code=404,
            detail="Заявка не найдена"
        )

    db.delete(request)
    db.commit()

    return {
        "message": "Заявка успешно удалена!"
    }


# Подключение CSS и JavaScript
app.mount(
    "/css",
    StaticFiles(directory=BASE_DIR / "css"),
    name="css"
)

app.mount(
    "/js",
    StaticFiles(directory=BASE_DIR / "js"),
    name="js"
)
