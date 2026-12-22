from sqlalchemy import Column, Integer, String, Text
from database import Base


# Создаём таблицу заявок
class Request(Base):

    # Название таблицы в базе данных
    __tablename__ = "requests"

    # Уникальный номер заявки
    id = Column(Integer, primary_key=True, index=True)

    # Имя заказчика
    name = Column(String(100), nullable=False)

    # Электронная почта
    email = Column(String(150), nullable=False)

    # Номер телефона
    phone = Column(String(30), nullable=False)

    # Тип необходимого сайта
    site_type = Column(String(100), nullable=False)

    # Описание проекта
    description = Column(Text, nullable=False)