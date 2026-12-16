# NexTask-AI REST API Documentation

Base URL: `http://localhost:5000/api`

All private endpoints require an `Authorization: Bearer <token>` header.

---

## 1. Health Check

### `GET /api/health`
Returns server status and active AI mode (`gemini` or `mock`).

**Response `200 OK`**
```json
{
  "success": true,
  "service": "NexTask-AI API",
  "status": "healthy",
  "aiMode": "mock",
  "timestamp": "2026-12-16T16:45:00.000Z"
}
```

---

## 2. Authentication

### `POST /api/auth/register`
Creates a new user account.

**Request Body**
```json
{
  "name": "Shivam Prasad",
  "email": "shivam@example.com",
  "password": "Password123!"
}
```

**Response `201 Created`**
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": {
      "_id": "...",
      "name": "Shivam Prasad",
      "email": "shivam@example.com",
      "role": "user"
    },
    "token": "<jwt>"
  }
}
```

### `POST /api/auth/login`
Authenticates an existing user.

**Request Body**
```json
{
  "email": "shivam@example.com",
  "password": "Password123!"
}
```

### `GET /api/auth/me` *(Protected)*
Returns the authenticated user's profile.

### `DELETE /api/auth/me` *(Protected)*
Permanently deletes the authenticated user's account and all associated tasks.

---

## 3. Tasks *(All Protected)*

### `GET /api/tasks`
Supports query parameters:
- `search` (string)
- `status`: `all` | `todo` | `in_progress` | `completed`
- `priority`: `all` | `low` | `medium` | `high` | `urgent`
- `category`: `all` | `Work` | `Engineering` | `Study` | `Personal` | `Health` | `Finance` | `Other`
- `overdue`: `true` | `false`
- `sortBy`: `createdAt` | `dueDate` | `priority` | `title` | `status`
- `sortOrder`: `asc` | `desc`
- `page` (default `1`), `limit` (default `50`)

### `GET /api/tasks/stats`
Returns completion rate, overdue count, due-soon count, subtask progress, and breakdowns by status, priority, and category.

### `POST /api/tasks`
Creates a task.

**Request Body**
```json
{
  "title": "Build NexTask-AI REST API",
  "description": "Implement JWT auth and task CRUD endpoints",
  "priority": "high",
  "status": "in_progress",
  "category": "Engineering",
  "dueDate": "2026-12-20T23:59:59.000Z",
  "subtasks": [
    { "title": "Define Mongoose schemas", "completed": true }
  ],
  "aiGenerated": false
}
```

### `GET /api/tasks/:id`
Fetches a single task owned by the authenticated user.

### `PATCH /api/tasks/:id`
Partially updates a task (including toggling `subtasks` or changing `status`).

### `DELETE /api/tasks/:id`
Deletes a task owned by the authenticated user.

---

## 4. AI Assistant *(All Protected)*

### `POST /api/ai/generate-description`
**Request Body**: `{ "title": "...", "category": "Engineering", "priority": "high" }`
**Response**: `{ "description": "...", "suggestedCategory": "...", "suggestedPriority": "...", "estimatedMinutes": 60, "provider": "gemini|mock" }`

### `POST /api/ai/breakdown`
**Request Body**: `{ "title": "...", "description": "...", "category": "Engineering" }`
**Response**: `{ "steps": [{ "title": "...", "completed": false }], "provider": "gemini|mock" }`

### `GET /api/ai/suggestions`
Analyzes the user's tasks and returns `{ "summary": "...", "suggestions": [...], "provider": "gemini|mock" }`.
