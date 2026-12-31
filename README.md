<div align="center">

# ✅ My Tasks

### A clean, fast to-do web app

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

A to-do app built with **vanilla HTML/CSS/JavaScript** on the front end and a **Node.js + Express + PostgreSQL** REST API on the back end.

## 🚀 Features

| | Feature | Details |
| --- | --- | --- |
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
    B["🌐 Browser<br/>script.js + pro.js"] -->|"fetch · JSON"| E["⚙️ Express API<br/>(Render)"]
    E --> P[("🗄️ PostgreSQL<br/>(Neon)")]
```

```
todo-app/
├── public/
│   ├── index.html        # UI and styles
│   ├── script.js         # Task logic
│   └── pro.js            # Quick add, focus mode, progress panel
├── server.js             # Express server and REST API
├── schema.sql            # Table, index and completed_at trigger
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
git clone https://github.com/<your-username>/todo-app.git
cd todo-app
docker compose up --build
```

Open <http://localhost:3000>. The database is created automatically on the first run.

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
npm install
createdb todo
psql -d todo -f schema.sql
cp .env.example .env
```

```env
DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/todo
PORT=3000
```

```bash
npm start        # or: npm run dev
```

## ☁️ Deploy with Neon + Render

### 1. Database on Neon

1. Create a project at [neon.com](https://neon.com).
2. Open the **SQL Editor**, paste the contents of `schema.sql`, and run it.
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
| Environment variable | `DATABASE_URL` = your Neon connection string |

Render provides `PORT` automatically.

> **Note:** a free Render web service sleeps after 15 minutes without traffic, so the next visit can take about a minute.

## 🔌 API reference

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| GET | `/tasks` | List all tasks | `200` |
| POST | `/tasks` | Create a task | `201` |
| PUT | `/tasks/:id` | Update a task | `200` |
| PUT | `/tasks/reorder` | Save order: `{"ids":[3,1,2]}` | `204` |
| DELETE | `/tasks/:id` | Delete a task | `204` |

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

Errors are JSON: `{ "error": "Validation failed", "details": ["title is required"] }` with status `400`, `404`, `413` or `500`.

## 🔒 Security notes

- Parameterized SQL queries, with whitelisted column names in updates.
- Request bodies are limited to 10 KB.
- `.env` is git-ignored. Never commit your Neon connection string.
- **There is no authentication.** Anyone with the deployed URL can view, edit and delete all tasks, so use demo data only.

## 📜 License

Add a license of your choice (for example [MIT](https://choosealicense.com/licenses/mit/)).