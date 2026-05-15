# Nexus Task Manager v2.0

A premium full-stack task manager built with the MERN stack (MongoDB, Express, React, Node.js).

## Features

- Task CRUD with priorities, categories, tags, due dates
- Drag-and-drop reordering
- Kanban board view
- Calendar view
- Subtasks & comments
- Pomodoro timer
- Activity feed & analytics
- Task templates
- Recurring tasks
- Dark/light theme
- Keyboard shortcuts
- Export (JSON/CSV)
- Offline fallback with localStorage

## Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB Atlas account (or local MongoDB)

### Development

```bash
# Install all dependencies
npm run install-all

# Start both frontend and backend
npm run dev
```

Frontend: http://localhost:3000
Backend API: http://localhost:5000

### Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in:

| Variable | Description |
|----------|-------------|
| `PORT` | Backend port (default: 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `NODE_ENV` | development / production |
| `CLIENT_URL` | Frontend URL for CORS |

### Production Build

```bash
npm run build:all
npm start
```

### Docker

```bash
docker-compose up --build
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List tasks (filter, search, category, priority, tag, status) |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| PATCH | `/api/tasks/:id/toggle` | Toggle completion |
| PATCH | `/api/tasks/:id/status` | Update status |
| PATCH | `/api/tasks/reorder/bulk` | Reorder tasks |
| DELETE | `/api/tasks/:id` | Delete task |
| DELETE | `/api/tasks/completed/clear` | Clear completed |
| GET | `/api/activity` | Activity feed |
| GET | `/api/stats` | Analytics |
| GET/POST/PUT/DELETE | `/api/templates` | Task templates |
| GET | `/health` | Health check |

## Tech Stack

- **Frontend:** React 18, CSS3 (glassmorphism, Inter font)
- **Backend:** Express 5, Mongoose 9, Helmet, Morgan, Rate Limiter
- **Database:** MongoDB Atlas
- **DevOps:** Docker, Docker Compose
