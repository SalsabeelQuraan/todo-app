<div align="center">

# ✅ My Tasks

### A clean, fast to-do web app

**Plan your day, set priorities, and never miss a deadline.**

![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A5%2018-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-12%2B-4169E1?logo=postgresql&logoColor=white)
![JavaScript](https://img.shields.io/badge/Vanilla_JS-no_framework-F7DF1E?logo=javascript&logoColor=black)
![Theme](https://img.shields.io/badge/Theme-light%20%7C%20dark-8A2BE2)

[Features](#-features) • [Quick start](#-getting-started) • [API](#-api-reference) • [Security](#-security-notes)

</div>

---

## ✨ What is My Tasks?

A clean, fast to-do web app built with **vanilla HTML/CSS/JavaScript** on the front end and a **Node.js + Express + PostgreSQL** REST API on the back end.

<!--
📸 Add screenshots here (recommended!). Example:

<p align="center">
  <img src="docs/screenshots/light.png" width="48%" alt="Light theme">
  <img src="docs/screenshots/dark.png" width="48%" alt="Dark theme">
</p>
-->

---

## 🚀 Features

| | Feature | Details |
| --- | --- | --- |
| ➕ | **Manage tasks** | Add, edit, complete, and delete tasks |
| 🏷️ | **Categories and priorities** | Work, Study, Personal · High, Medium, Low |
| ⏰ | **Due dates** | "Due today" and "Overdue" indicators |
| 🔍 | **Search and filters** | Live search, status filters (All / Active / Completed), category filter |
| 🖱️ | **Drag & drop** | Reorder tasks, saved to the database |
| ↩️ | **Undo** | Restore deleted tasks (single task or "clear completed") |
| 🌗 | **Light / dark theme** | Follows system preference, remembered per browser |
| 🔢 | **Summary counters** | Total, completed, remaining |

And under the hood:

- ✔️ Server-side validation and consistent JSON error responses
- 🛡️ XSS-safe rendering (`textContent` instead of `innerHTML` for user data)

---

## 🧱 Tech stack

| Layer | Technology |
| --- | --- |
| 🎨 Frontend | HTML, CSS, vanilla JavaScript |
| ⚙️ Backend | Node.js, Express 4 |
| 🗄️ Database | PostgreSQL (via `pg`) |
| 🔧 Config | `dotenv` |

```mermaid
flowchart LR
    B["🌐 Browser<br/>index.html + script.js"] -->|"fetch · JSON"| E["⚙️ Express REST API"]
    E --> P[("🗄️ PostgreSQL")]
```

<details>
<summary><b>📁 Project structure</b></summary>

<br>

```
todo-app/
├── public/
│   ├── index.html      # UI and styles
│   └── script.js       # Frontend logic (talks to the API with fetch)
├── server.js           # Express server and REST API
├── schema.sql          # Database schema
├── package.json
├── .env.example        # Environment variables template
└── .gitignore
```

> The server serves static files from the `public/` folder, so `index.html` and `script.js` must live there.

</details>

---

## ⚡ Getting started

> **Prerequisites:** [Node.js](https://nodejs.org/) 18+ and [PostgreSQL](https://www.postgresql.org/) 12+.

### 1. Clone and install

```bash
git clone https://github.com/<your-username>/todo-app.git
cd todo-app
npm install
```

### 2. Create the database

```bash
createdb todo
psql -d todo -f schema.sql
```

### 3. Configure environment variables

Copy the example file and edit it:

```bash
cp .env.example .env
```

```env
DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/todo
PORT=3000
```

### 4. Run

```bash
npm start        # production
npm run dev      # auto-restart on file changes (Node 18.11+)
```

Open **<http://localhost:3000>** 🎉

---

## 🔌 API reference

Base URL: `http://localhost:3000`

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| GET | `/tasks` | List all tasks (ordered by position) | `200` |
| POST | `/tasks` | Create a task (added to the top) | `201` |
| PUT | `/tasks/:id` | Update one or more fields of a task | `200` |
| PUT | `/tasks/reorder` | Save a new order from an array of ids | `204` |
| DELETE | `/tasks/:id` | Delete a task | `204` |

### Task object

```json
{
  "id": 1,
  "title": "Finish the report",
  "done": false,
  "category": "work",
  "priority": "high",
  "due_date": "2026-10-20",
  "position": -1,
  "created_at": "2026-10-15T10:30:00.000Z"
}
```

### Field rules

| Field | Type | Rules |
| --- | --- | --- |
| `title` | string | Required on create, 1–150 characters (trimmed) |
| `done` | boolean | Optional, defaults to `false` |
| `category` | string | `""`, `work`, `study`, or `personal` |
| `priority` | string | `high`, `medium` (default), or `low` |
| `due_date` | string | `YYYY-MM-DD` (valid calendar date) or `null` |

<details>
<summary><b>🧪 Try it with curl</b></summary>

<br>

```bash
# Create
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Read a book","category":"personal","priority":"low"}'

# Mark as done
curl -X PUT http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"done":true}'

# Reorder
curl -X PUT http://localhost:3000/tasks/reorder \
  -H "Content-Type: application/json" \
  -d '{"ids":[3,1,2]}'

# Delete
curl -X DELETE http://localhost:3000/tasks/1
```

</details>

### Errors

Errors are returned as JSON with an appropriate status code:

```json
{ "error": "Validation failed", "details": ["title is required"] }
```

| Status | Meaning |
| --- | --- |
| `400` | Validation error, invalid id, or bad JSON |
| `404` | Task or route not found |
| `413` | Request body larger than 10 KB |
| `500` | Internal server error |

---

## 🔒 Security notes

- 🧱 All SQL uses parameterized queries; dynamic column names in updates come only from a validated whitelist.
- 📏 Request bodies are limited to 10 KB.
- 🚫 `.env` is git-ignored. Never commit real credentials.

---

## 📜 License

Add a license of your choice (for example [MIT](https://choosealicense.com/licenses/mit/)).
