# AI Powered Personal Finance Intelligence Platform

Track Smarter. Spend Better. Save More with AI.

## Project Overview

This is a premium, responsive personal finance web application built for a final year project. It helps users manage income, expenses, budgets, goals, reminders, reports, and AI-based future spending insights from a modern dashboard.

The project currently stores data locally in JSON files inside `backend/data` so it can run easily on one machine for demos. The backend is structured so MongoDB and Mongoose can be introduced later with minimal API changes.

## Features

- JWT-based authentication with register, login, profile update, and forgot password UI
- Public marketing pages: Home, About, Features, How It Works
- Protected dashboard with responsive sidebar and topbar
- Income and expense CRUD
- Filters, search, date range filtering, and inline transaction editing
- Budget planner with budget used percentage, 80% warning, and over-budget states
- Goals and savings tracker with progress updates
- Bills and EMI reminders with paid, pending, and overdue states
- Dashboard analytics cards and charts using Recharts
- AI expense prediction with Python-ready integration and JS fallback
- AI financial assistant with rule-based answers using user data
- CSV bank statement import
- Receipt scanner placeholder flow
- Voice expense entry using browser Web Speech API
- Subscription detector for repeating transactions
- What-if analysis simulator
- Monthly/category reports with PDF and CSV export
- Light and dark mode support

## Tech Stack

### Frontend

- Next.js
- Tailwind CSS
- ShadCN-style reusable UI components
- Recharts
- Framer Motion

### Backend

- Node.js
- Express.js
- JWT
- bcryptjs

### Database / Storage

- Local JSON storage for now in `backend/data`
- MongoDB + Mongoose ready architecture for later upgrade

### AI / ML

- Python
- Pandas
- Scikit-learn
- Expense prediction bridge integrated with backend

## Folder Structure

```text
personal-finance-ai/
├── frontend/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── public/
│   └── services/
├── backend/
│   ├── controllers/
│   ├── data/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
├── ai-model/
│   ├── expense_prediction.py
│   ├── predict.py
│   ├── requirements.txt
│   └── training_data.csv
└── README.md
```

## Installation Steps

### 1. Install root dependencies

```bash
npm install
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Install frontend dependencies

```bash
cd ../frontend
npm install
```

### 4. Optional Python AI setup

Install Python 3.10+ and then:

```bash
cd ai-model
pip install -r requirements.txt
```

If Python is not available, the backend automatically falls back to a built-in JavaScript prediction engine so the app still works locally.

## Environment Variables

### Backend `.env`

Create `backend/.env`:

```env
PORT=5000
JWT_SECRET=change_this_secret
CLIENT_URL=http://localhost:3000
PYTHON_CMD=python
```

### Frontend `.env.local`

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Running the Project

From the project root:

```bash
npm run dev
```

Or run separately:

```bash
npm run dev:backend
npm run dev:frontend
```

Frontend: `http://localhost:3000`  
Backend: `http://localhost:5000`

## Backend API List

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `GET /api/auth/me`
- `PUT /api/auth/profile`
- `DELETE /api/auth/profile`

### Dashboard

- `GET /api/dashboard`

### Transactions

- `POST /api/transactions`
- `GET /api/transactions`
- `GET /api/transactions/:id`
- `PUT /api/transactions/:id`
- `DELETE /api/transactions/:id`
- `POST /api/transactions/import-csv`
- `POST /api/transactions/receipt-scan`
- `POST /api/transactions/voice-parse`
- `GET /api/transactions/subscriptions`

### Budget

- `POST /api/budget`
- `GET /api/budget`
- `PUT /api/budget/:id`
- `DELETE /api/budget/:id`

### Goals

- `POST /api/goals`
- `GET /api/goals`
- `PUT /api/goals/:id`
- `DELETE /api/goals/:id`

### Reminders

- `POST /api/reminders`
- `GET /api/reminders`
- `PUT /api/reminders/:id`
- `DELETE /api/reminders/:id`

### Reports

- `GET /api/reports/monthly`
- `GET /api/reports/yearly`
- `GET /api/reports/category`
- `GET /api/reports/download-pdf`
- `GET /api/reports/export-csv`

### AI

- `POST /api/ai/predict`
- `GET /api/ai/predictions`
- `POST /api/ai/assistant`
- `POST /api/ai/what-if`

## Screenshots Placeholder

- Home page screenshot
- Dashboard screenshot
- Budget planner screenshot
- AI prediction screenshot
- Reports screenshot

## Future Scope

- Replace local JSON storage with MongoDB + Mongoose
- Add real OCR for receipt scanning
- Add email-based password reset
- Add live bank integrations
- Add notification scheduling for reminders
- Store and reuse trained ML model artifacts
- Add admin analytics and multi-user insights

## Notes

- Data is user-wise and protected by JWT middleware.
- The current build is optimized for local demo usage first.
- Python is optional for the current local setup because the backend includes a prediction fallback when Python is unavailable on the machine.
