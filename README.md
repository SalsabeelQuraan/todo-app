<div align="center">

# ✅ My Tasks

### A clean, fast to-do web app with user accounts

**Plan your day, stay focused, and see your progress.**

![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A5%2022-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Render](https://img.shields.io/badge/Deploy-Render-000000?logo=render&logoColor=white)

[Features](#-features) • [Docker](#-run-with-docker) • [Local setup](#-run-without-docker) • [Deploy](#-deploy-with-neon--render) • [API](#-api-reference)

</div>

---

## ✨ Overview

A to-do app built with **vanilla HTML/CSS/JavaScript** on the front end and a **Node.js + Express + PostgreSQL** REST API on the back end. Each user has an account and sees only their own tasks.

## 🚀 Features

| | Feature | Details |
| --- | --- | --- |
| 🔐 | **Accounts** | Create account, log in, log out with email and password |
| 👤 | **Private tasks** | Every user can only view and change their own tasks |
| ➕ | **Manage tasks** | Add, edit, complete, and delete |
| ⚡ | **Smart quick add** | `Finish report tomorrow #work !high` sets the date, category and priority |
| 🎯 | **Focus mode** | Shows the most urgent task with a 25-minute timer |
| 📊 | **Progress panel** | Last 7 days chart, daily streak, overdue count |
| 🏷️ | **Categories and priorities** | Work, Study, Personal · High, Medium, Low |
| 🔍 | **Search and filters** | Live search, status and category filters |
| 🖱️ | **Drag & drop** | Order saved to the database |
| ↩️ | **Undo** | Restore deleted tasks |
| 🌗 | **Light / dark theme** | Follows system preference |

Quick add keywords: `#work` `#study` `#personal`, `!high` `!medium` `!low`, `today` / `اليوم`, `tomorrow` / `بكرا`.

## 🧱 Tech stack

```mermaid
flowchart LR
    B["🌐 Browser<br/>script.js + pro.js + session.js"] -->|"fetch · JSON · cookie"| E["⚙️ Express API<br/>(Render)"]
    E --> P[("🗄️ PostgreSQL<br/>(Neon)")]
```

```
todo-app/
├── public/
│   ├── index.html        # Main UI and styles
│   ├── login.html        # Log in and create account
│   ├── session.js        # Log out button, redirect when logged out
│   ├── script.js         # Task logic
│   └── pro.js            # Quick add, focus mode, progress panel
├── server.js             # Express server and task API
├── auth.js               # Accounts, sessions and route protection
├── schema.sql            # Tasks table, index and completed_at trigger
├── auth-migration.sql    # Users and sessions tables, task owner
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── package.json
├── .env.example
└── .gitignore
```

## 🐳 Run with Docker

Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
git clone https://github.com/SalsabeelQuraan/todo-app.git
cd todo-app
docker compose up --build
```

Open <http://localhost:3000> and create an account. The database is created automatically on the first run.

| Command | Result |
| --- | --- |
| `docker compose up -d` | Run in the background |
| `docker compose logs -f app` | Show server logs |
| `docker compose down` | Stop, keep data |
| `docker compose down -v` | Stop and **delete data** |

To change the local database password, set `POSTGRES_PASSWORD` in `.env` (letters and numbers) before the first run.

## 💻 Run without Docker

Requires Node.js 22+ and PostgreSQL.

```bash
git clone https://github.com/SalsabeelQuraan/todo-app.git
cd todo-app
npm install
createdb todo
psql -d todo -f schema.sql
psql -d todo -f auth-migration.sql
cp .env.example .env   # Windows: copy .env.example .env
```

Edit `.env` and set your own PostgreSQL user and password:

```env
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/todo
PORT=3000
```

Then start the server and open <http://localhost:3000>:

```bash
npm start        # or: npm run dev
```

## 🔄 Upgrading an existing database

Run the migration (safe to run more than once). Without Docker:

```bash
# Use your own connection string (the shell does not read .env by itself)
psql "postgresql://USER:PASSWORD@HOST:5432/DBNAME" -f auth-migration.sql
```

With Docker:

```bash
docker compose up -d --build
docker compose cp auth-migration.sql db:/tmp/m.sql
docker compose exec db psql -U todo -d todo -f /tmp/m.sql
```

Tasks created before accounts existed have no owner and stay hidden. Create your account, then assign them to it. With Docker, open the database shell using `docker compose exec db psql -U todo -d todo`, then run:

```sql
UPDATE tasks SET user_id = (SELECT id FROM users WHERE email = 'you@example.com')
WHERE user_id IS NULL;
```

## 🌍 Deploy with Neon + Render

### 1. Database on Neon

1. Create a project at [neon.com](https://neon.com).
2. Open the **SQL Editor**, run the contents of `schema.sql`, then `auth-migration.sql`.
3. Click **Connect** and copy the connection string (keep `sslmode=require`).

### 2. App on Render

1. Push the project to GitHub.
2. On [render.com](https://render.com), create a **New → Web Service** and connect the repository.
3. Use these settings:

| Setting | Value |
| --- | --- |
| Language | `Node` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Environment variable | `DATABASE_URL` = Neon connection string |
| Environment variable | `COOKIE_SECURE` = `true` |

Render provides `PORT` automatically.

> **Note:** a free Render web service sleeps after 15 minutes without traffic, so the next visit can take about a minute.

## 🔌 API reference

### Authentication

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| POST | `/auth/register` | Create an account and log in | `201` |
| POST | `/auth/login` | Log in | `200` |
| POST | `/auth/logout` | Log out | `204` |
| GET | `/auth/me` | Current user | `200` |

Register and login take `{ "email": "you@example.com", "password": "at-least-8-chars" }`. Passwords are 8–128 characters.

### Tasks (login required)

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| GET | `/tasks` | List your tasks | `200` |
| POST | `/tasks` | Create a task | `201` |
| PUT | `/tasks/:id` | Update a task | `200` |
| PUT | `/tasks/reorder` | Save order: `{"ids":[3,1,2]}` | `204` |
| DELETE | `/tasks/:id` | Delete a task | `204` |

Example task:

```json
{
  "id": 1,
  "title": "Finish the report",
  "done": true,
  "category": "work",
  "priority": "high",
  "due_date": "2026-10-20",
  "position": -1,
  "created_at": "2026-10-15T10:30:00.000Z",
  "completed_at": "2026-10-18T14:00:00.000Z"
}
```

| Field | Rules |
| --- | --- |
| `title` | Required on create, 1–150 characters |
| `done` | Boolean, defaults to `false` |
| `category` | `""`, `work`, `study`, `personal` |
| `priority` | `high`, `medium` (default), `low` |
| `due_date` | `YYYY-MM-DD` or `null` |
| `completed_at` | Read-only, set by the database when a task is done |

Errors are JSON, for example `{ "error": "Please log in." }`. Status codes: `400`, `401`, `404`, `409` (email already registered), `413`, `429` (too many attempts) and `500`.

## 🔒 Security notes

- Passwords are hashed with `scrypt` and a random salt.
- Sessions last 7 days in an `HttpOnly`, `SameSite=Lax` cookie. Only a hash of the token is stored.
- Register and login share a limit of 10 attempts per IP every 15 minutes (kept in memory).
- Every task query is filtered by the logged-in user.
- Parameterized SQL queries, with whitelisted column names in updates.
- Request bodies are limited to 10 KB.
- `.env` is git-ignored. Never commit your Neon connection string.
- Not included yet: email verification and password reset.
