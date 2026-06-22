# ToDo API

REST API для менеджера задач на Node.js + Express + MongoDB.

## Установка

```bash
npm install
```

## Настройка

Скопируйте `.env` и укажите свои значения:

```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/todo-app
JWT_SECRET=your_secret_key
```

## Запуск

```bash
npm start        # production
npm run dev      # development
```

## Тесты

```bash
npm test
```

## Эндпоинты

| Метод  | Путь                 | Описание                    |
|--------|----------------------|-----------------------------|
| POST   | /api/auth/register   | Регистрация                 |
| POST   | /api/auth/login      | Вход                        |
| GET    | /api/tasks           | Все задачи (фильтр: ?completed=true/false) |
| GET    | /api/tasks/:id       | Одна задача                 |
| POST   | /api/tasks           | Создать задачу              |
| PATCH  | /api/tasks/:id       | Обновить задачу             |
| DELETE | /api/tasks/:id       | Удалить задачу              |

Все маршруты `/api/tasks` требуют заголовок `Authorization: Bearer <token>`.
