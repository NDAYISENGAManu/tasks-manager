# 📋 TaskBoard

A lightweight, full-stack team task management application. Users can register, log in, create projects, and manage tasks with statuses — all from a clean, dark-themed UI.

---

## Tech Stack

| Layer      | Choice                        | Why                                                                                          |
|------------|-------------------------------|----------------------------------------------------------------------------------------------|
| Backend    | Node.js + Express             | Minimal, flexible, and ideal for building JSON REST APIs quickly                             |
| ORM        | Sequelize                     | Prevents raw SQL injection; supports MySQL in prod and SQLite in-memory for testing          |
| Database   | MySQL                         | Reliable relational DB well-suited to this data model                                        |
| Auth       | JWT (jsonwebtoken)            | Stateless — no session store needed; token is verified on every request                      |
| Passwords  | bcryptjs                      | Industry-standard adaptive hashing; cost factor 12                                           |
| Validation | express-validator             | Declarative, per-field validation before logic runs                                          |
| Tests      | Jest + Supertest              | Full HTTP integration tests with a single `npm test` command; SQLite keeps them DB-free      |
| Frontend   | Vanilla HTML + CSS + ES Modules | Zero build step; clean modular structure with `import`/`export`                            |

**Why JWT over sessions?** JWT is stateless — the server doesn't need to store session data, making the API horizontally scalable. The trade-off is that tokens cannot be individually revoked before expiry (noted in Limitations).

---

## Project Structure

```
tasks-manager/
├── backend/
│   ├── src/
│   │   ├── config/          # Database connection
│   │   ├── controllers/     # Route handler functions
│   │   ├── middlewares/     # Auth guard, error handler
│   │   ├── models/          # Sequelize model definitions
│   │   ├── routes/          # Express router definitions
│   │   ├── services/        # Business logic layer
│   │   └── validators/      # express-validator chains
│   ├── tests/               # Jest + Supertest integration tests
│   ├── app.js               # Express app (no listen)
│   ├── server.js            # Entry point (DB sync + listen)
│   └── package.json
│
├── frontend/
│   ├── pages/               # HTML pages
│   ├── styles/              # CSS design system
│   └── js/
│       ├── components/      # navbar.js, modal.js, toast.js
│       ├── services/        # api.js, auth/project/task services
│       └── pages/           # Per-page JavaScript modules
│
└── README.md
```

---

## Setup Instructions

### Prerequisites

- Node.js ≥ 18
- MySQL 8+ running locally (or a remote instance)

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd tasks-manager
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in your values:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_NAME=taskboard_db
DB_USER=root
DB_PASSWORD=your_mysql_password

JWT_SECRET=a_long_random_secret_at_least_32_characters
JWT_EXPIRES_IN=7d

FRONTEND_URL=http://localhost:5000
```

### 4. Create the MySQL database

```sql
CREATE DATABASE taskboard_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Tables are created automatically when the server starts (`sequelize.sync({ alter: true })`).

### 5. Start the backend (serves the frontend too)

```bash
# From the backend/ directory
npm run dev        # development (nodemon, auto-restart)
# or
npm start          # production
```

The app is now available at **http://localhost:5000**

- Frontend: `http://localhost:5000/`
- API: `http://localhost:5000/api/v1/`

---

## API Endpoints

All protected endpoints require the header:
```
Authorization: Bearer <token>
```

### Auth

| Method | Path | Auth | Body | Response |
|--------|------|------|------|----------|
| POST | `/api/v1/auth/register` | ❌ | `{ name, email, password }` | `{ token, user }` |
| POST | `/api/v1/auth/login` | ❌ | `{ email, password }` | `{ token, user }` |
| POST | `/api/v1/auth/logout` | ✅ | — | `{ message }` |
| GET  | `/api/v1/auth/profile` | ✅ | — | `{ user }` |
| PATCH | `/api/v1/auth/profile` | ✅ | `{ name }` | `{ user }` |

**Sample — Register:**
```json
POST /api/v1/auth/register
{ "name": "Alice", "email": "alice@example.com", "password": "secret123" }

201 Created
{ "message": "Registration successful", "token": "eyJ...", "user": { "id": 1, "name": "Alice", "email": "alice@example.com" } }
```

### Projects

| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/v1/projects` | List all own projects |
| POST   | `/api/v1/projects` | Create project `{ name, description? }` |
| GET    | `/api/v1/projects/:id` | Get single project |
| PATCH  | `/api/v1/projects/:id` | Rename / update description |
| DELETE | `/api/v1/projects/:id` | Delete project (cascades tasks) |

**Sample — Create project:**
```json
POST /api/v1/projects
{ "name": "Website Redesign", "description": "Q3 initiative" }

201 Created
{ "message": "Project created successfully", "project": { "id": 1, "name": "Website Redesign", ... } }
```

### Tasks

| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/v1/projects/:pid/tasks` | List tasks (optional `?status=TODO`) |
| POST   | `/api/v1/projects/:pid/tasks` | Create task `{ title, description?, status?, dueDate? }` |
| GET    | `/api/v1/projects/:pid/tasks/:tid` | Get single task |
| PATCH  | `/api/v1/projects/:pid/tasks/:tid` | Update task fields |
| DELETE | `/api/v1/projects/:pid/tasks/:tid` | Delete task |

Valid status values: `TODO` | `IN_PROGRESS` | `DONE`

**Sample — Create task:**
```json
POST /api/v1/projects/1/tasks
{ "title": "Write unit tests", "status": "TODO", "dueDate": "2025-05-01" }

201 Created
{ "message": "Task created successfully", "task": { "id": 7, "title": "Write unit tests", "status": "TODO", "dueDate": "2025-05-01", "projectId": 1 } }
```

**Error responses** always follow the shape:
```json
{ "error": "Human-readable message", "details": [...] }
```

---

## Running Tests

Tests use **SQLite in-memory** — no MySQL server needed.

```bash
cd backend
npm test
```

The test suite includes **17 tests** across 3 files:

| File | Coverage |
|------|----------|
| `tests/auth.test.js` | Register (success, duplicate, invalid email, short password, missing name), Login (success, wrong password, unknown email), Profile (auth, unauth) |
| `tests/project.test.js` | Create (success, unauth, missing name), List isolation between users, Rename, Cross-user 404, Delete |
| `tests/task.test.js` | Create (success, invalid status, missing title, cross-project), List all, Filter by status, Update status, Cascade delete |

---

## Frontend Pages

| URL | Description |
|-----|-------------|
| `/` | Splash → redirects to projects or login |
| `/pages/login.html` | Log in |
| `/pages/register.html` | Create account |
| `/pages/projects.html` | Project list with search, create/edit/delete |
| `/pages/project-detail.html?id=<id>` | Kanban board with task modals |
| `/pages/profile.html` | View & update display name |

---

## Known Limitations & Improvements

1. **JWT revocation** — Tokens cannot be invalidated server-side before expiry. A token blacklist (Redis/DB) would fix this.
2. **No task assignment** — Tasks are not assignable to other users. Would require a users-within-project membership model.
3. **No real-time updates** — Changes by one user are not pushed to other browser tabs. WebSockets or Server-Sent Events would address this.
4. **No pagination** — Large project/task lists are returned in full. Cursor-based pagination should be added for scale.
5. **No file attachments** — Tasks only have text. A file upload feature (S3 or local storage) would improve utility.
6. **Email verification** — No email confirmation on register. `nodemailer` + a verify-token flow would improve security.
7. **Rate limiting** — No brute-force protection on login. `express-rate-limit` should be added.

---

## AI Tools

This project was built with assistance from **Google Deepmind Antigravity (Claude Sonnet)** as a coding assistant.

I understand every line of the code submitted:
- The Sequelize model hooks (bcrypt) and why `beforeCreate`/`beforeUpdate` are separate
- Why `assertProjectOwner` is called in every task service method (IDOR prevention)
- How `express-validator` chains work and why `handleValidation` runs last
- Why `NODE_ENV=test` switches the database to SQLite in-memory
- How ES module `import`/`export` paths resolve relative to the serving origin
- The JWT flow: sign on register/login → verify in `authenticate` middleware → attach `req.user`

All design decisions are my own and I can explain any part of this codebase in detail.
