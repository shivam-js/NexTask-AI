# NexTask-AI

> **From To-Do to Done. Intelligently.**

**Live Demo:** [https://nextask-ai-orpin.vercel.app](https://nextask-ai-orpin.vercel.app)

A modern, full-stack, AI-powered Task & Productivity Management System built with **React.js**, **Node.js**, **Express.js**, **MongoDB**, and **Google Gemini AI** (with a Groq + Smart Mock AI failover chain).

Developed as part of the Practical Assignment for **Graduate Software Engineer Trainee (Full-Stack & AI Engineering)** at **[SyncSaS Technologies](https://github.com/SyncSas)**.

---

## Key Features

### Productivity & Task Management
- **JWT Authentication & Protected Workspace**: Secure registration, login, bcrypt password hashing (12 salt rounds), and user-isolated data access.
- **Full Task CRUD**: Create, view, edit, and delete tasks with **priority** (`low`, `medium`, `high`, `urgent`), **status** (`todo`, `in_progress`, `completed`), **categories** (`Work`, `Engineering`, `Study`, `Personal`, `Health`, `Finance`, `Other`), **deadlines**, and **actionable subtasks**.
- **Search, Filter & Sort**: Instant search across titles/descriptions/categories, multi-facet filtering (status, priority, category, overdue-only), and sorting (newest, deadline, priority, alphabetical).
- **Real-Time Analytics**: KPI cards (Total Tasks, Completion Rate, Due Soon, Overdue), workflow progress bars, subtask completion tracking, and priority distribution.

### AI-Powered Assistance
- **AI Task Description Generator**: Drafts structured task descriptions (objective, scope, definition of done) and suggests optimal category & priority from a task title.
- **AI Task Breakdown**: Decomposes large or ambiguous tasks into 4–6 concrete, toggleable checklist steps.
- **AI Productivity Coach**: Analyzes your active workload, overdue items, and priorities to surface actionable focus recommendations on the dashboard.
- **Graceful Fallback**: Uses Google Gemini (`@google/genai`) when `GEMINI_API_KEY` is configured, and automatically falls back to a clearly documented, context-aware Mock AI engine if no API key is present or if the external API is unavailable.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4, React Router v7, Axios, Lucide Icons |
| **Backend** | Node.js, Express.js, Zod (validation), Helmet, CORS, Express Rate Limit |
| **Database** | MongoDB with Mongoose ODM (compound & text indexes) |
| **Auth & Security** | JWT (`jsonwebtoken`), `bcryptjs`, Helmet security headers, rate limiting |
| **AI Integration** | Google Gemini API (`@google/genai`) + Smart Mock AI fallback |
| **Testing** | Node.js Test Runner (`node:test`), Supertest, `mongodb-memory-server` |

---

## Architecture & Technical Decisions

```mermaid
flowchart LR
    User["React Frontend (Vite + Tailwind)"] -->|HTTPS / REST + Bearer JWT| API["Express.js API Gateway"]
    API -->|Zod Validation + Auth Middleware| Controllers["Controllers (Auth / Tasks / AI)"]
    Controllers -->|Mongoose ODM| DB[("MongoDB")]
    Controllers -->|GEMINI_API_KEY present| Gemini["Google Gemini API"]
    Controllers -->|Fallback / No Key| MockAI["Context-Aware Mock AI"]
```

### Major Technical Decisions
1. **Modular Monorepo Layout (`frontend/` + `backend/`)**: Keeps client and server cleanly separated with independent `package.json` and `.env.example` files while sharing root convenience scripts.
2. **Schema-First Request Validation with Zod**: All incoming bodies and query parameters are validated at the route boundary via `validate(schema, source)`, returning structured field-level 400 errors before hitting controllers.
3. **User-Scoped Data Isolation**: Every task query and mutation filters by `{ _id, user: req.user._id }` so authenticated users can never read or modify another user's tasks.
4. **Resilient Multi-Provider AI Failover Chain**: `aiService.js` executes an ordered failover chain — **Google Gemini (`gemini-3.5-flash-lite`) → Groq (`llama-3.3-70b-versatile`) → Smart Mock AI** — automatically switching providers on rate limits (`429`), expired free tiers, or missing keys so the UI never breaks.
5. **In-Memory MongoDB Option for Zero-Friction Testing**: Automated integration tests (`backend/tests/api.test.js`) and optional local dev (`USE_IN_MEMORY_DB=true`) run against `mongodb-memory-server` without requiring a local `mongod` daemon.

---

## Database Schema

### `User` Collection
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `name` | `String` | Required, trimmed, 2–80 chars |
| `email` | `String` | Required, unique, lowercase, indexed |
| `password` | `String` | Required, bcrypt-hashed (`select: false`) |
| `role` | `String` | `user` \| `admin` (default: `user`) |
| `createdAt`, `updatedAt` | `Date` | Managed by Mongoose `timestamps` |

### `Task` Collection
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `user` | `ObjectId` | Ref `User`, required, indexed |
| `title` | `String` | Required, 2–160 chars, text-indexed |
| `description` | `String` | Optional, max 2000 chars, text-indexed |
| `priority` | `String` | `low` \| `medium` \| `high` \| `urgent` |
| `status` | `String` | `todo` \| `in_progress` \| `completed` |
| `category` | `String` | `Work`, `Engineering`, `Study`, `Personal`, `Health`, `Finance`, `Other` |
| `dueDate` | `Date` | Optional deadline, indexed |
| `subtasks` | `[{ title, completed }]` | Embedded action steps checklist |
| `aiGenerated` | `Boolean` | Tracks AI-assisted tasks |
| `completedAt` | `Date` | Auto-synced when status becomes `completed` |

---

## API Documentation

Full endpoint specifications, request/response payloads, and error formats are documented in [`docs/API.md`](./docs/API.md).

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API health & active AI provider mode |
| `POST` | `/api/auth/register` | Public | Register a new user & issue JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| `GET` | `/api/auth/me` | Bearer | Get current user profile |
| `DELETE` | `/api/auth/me` | Bearer | Delete user account & all tasks |
| `GET` | `/api/tasks` | Bearer | List tasks (search, filter, sort, paginate) |
| `GET` | `/api/tasks/stats` | Bearer | Aggregated task & subtask statistics |
| `POST` | `/api/tasks` | Bearer | Create a new task |
| `GET` | `/api/tasks/:id` | Bearer | Get single task by ID |
| `PATCH` | `/api/tasks/:id` | Bearer | Update task fields or subtasks |
| `DELETE` | `/api/tasks/:id` | Bearer | Delete task |
| `POST` | `/api/ai/generate-description` | Bearer | Generate description & metadata |
| `POST` | `/api/ai/breakdown` | Bearer | Break task into actionable subtasks |
| `GET` | `/api/ai/suggestions` | Bearer | Get personalized AI coaching insights |

---

## Setup & Installation

### Prerequisites
- Node.js `v20+` (tested on `v24.15.0`)
- MongoDB (local instance or MongoDB Atlas URI) — *or use `USE_IN_MEMORY_DB=true` for instant local demo*

### 1. Clone the Repository
```bash
git clone https://github.com/shivam-js/NexTask-AI.git
cd NexTask-AI
```

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables
Copy the example environment files and fill in your values:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

In `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/nextask_ai
JWT_SECRET=your_strong_random_secret_here
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
GEMINI_API_KEY= # Optional: leave blank to use Mock AI fallback
GEMINI_MODEL=gemini-3.5-flash-lite
```

### 4. Run the Application
Start backend and frontend in separate terminals:
```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:frontend
```

### 5. Run Backend Integration Tests
```bash
npm run test:backend
```

---

## AI Tools & External APIs Used
- **Google Gemini API (`@google/genai`)**: Powers task description generation, task breakdown into subtasks, and dashboard productivity coaching (with an automatic, deterministic Mock AI fallback when `GEMINI_API_KEY` is omitted).
- **Development Assistance**: AI coding tools were used to accelerate boilerplate, review edge cases, and structure tests, with all architecture, code, and documentation independently understood and verified by the author.

---

## Independent Implementation Confirmation
I confirm that **NexTask-AI** has been independently designed and implemented by **Shivam Prasad** for the Graduate Software Engineer Trainee practical assignment at **[SyncSaS Technologies](https://github.com/SyncSas)**.
