<div align="center">
  <img src="https://raw.githubusercontent.com/jatra/Omni-Copilot/main/frontend/public/favicon.ico" alt="Omni Copilot Logo" width="100"/>

  # 🚀 Omni Copilot

  **The Universal AI Workspace That Orchestrates Your Daily Tools.**

  [![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
  [![FastAPI](https://img.shields.io/badge/FastAPI-0.116-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
  [![LangGraph](https://img.shields.io/badge/LangGraph-Orchestrator-4B5563?style=for-the-badge)](https://www.langchain.com/langgraph)
  [![Prisma](https://img.shields.io/badge/Prisma-7.x-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
  [![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.x-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
  [![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

  <p align="center">
    <a href="#-features">Features</a> •
    <a href="#-tech-stack">Tech Stack</a> •
    <a href="#-quick-start">Quick Start</a> •
    <a href="#-environment-setup">Environment Setup</a> •
    <a href="#-production-integrations">Integrations</a>
  </p>
</div>

---

## 🌟 Overview

**Omni Copilot** is a cutting-edge, chat-first universal AI workspace designed to seamlessly orchestrate your daily tools from a single, unified interface. Built with modern web technologies, it bridges the gap between conversational AI and practical tool execution.

Stop context-switching. Let Omni Copilot handle your emails, schedule meetings, write code, search the web, and manage your documents—all from one tab.

<br>

## ✨ Features

*   💬 **Real-time Chat:** Blazing-fast streaming responses powered by advanced Large Language Models.
*   🤖 **Multi-Agent Orchestration:** Powered by **LangGraph**, specific tasks are routed to specialized agents (e.g., CodeAgent, CalendarAgent, DocsAgent).
*   🔌 **Extensive Integrations Hub:**
    *   📧 **Gmail & Google Calendar**
    *   📂 **Google Drive & Sheets**
    *   🐙 **GitHub**
    *   📝 **Notion**
    *   💬 **Slack & Discord**
*   ⌨️ **Command Palette Workflow:** Instant access to actions via `Cmd+K`.
*   🧠 **Long-Term Memory:** Persistent context via Vector Databases (`Qdrant` / `Mem0`) so your agents never forget past conversations.
*   🔄 **Action History:** Robust history tracking with built-in undo patterns.
*   🎨 **Beautiful Theming:** Exquisite Dark and Light mode experiences.

<br>

## 🏗️ Architecture & Tech Stack

Omni Copilot embraces a scalable monorepo structure, neatly dividing the modern frontend from the robust AI backend capability.

### 🎨 Frontend

The interface is built for speed, aesthetics, and optimal user experience.

*   **Framework:** Next.js 14 (App Router) + TypeScript
*   **Styling:** Tailwind CSS + Framer Motion (for buttery-smooth micro-animations)
*   **UI Components:** shadcn/ui primitives + beautiful custom 21st-inspired UI
*   **State Management:** Zustand + React Query
*   **Authentication:** NextAuth v5
*   **Database ORM:** Prisma

### ⚙️ Backend

A high-performance orchestration layer designed to handle complex multi-step reasoning.

*   **API Framework:** FastAPI
*   **AI Orchestration:** LangGraph
*   **Validation:** Pydantic v2
*   **Database Mapping:** SQLAlchemy + Psycopg
*   **Vector Database:** Qdrant client + FastEmbed (`sentence-transformers/all-MiniLM-L6-v2`)
*   **Caching/Rate Limiting:** Upstash/Redis ready config

<br>

## 🚀 Quick Start

Get Omni Copilot running on your local machine in minutes.

### 1️⃣ Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 2️⃣ Backend Setup

```bash
cd backend
python -m venv .venv
# On Windows use: .venv\Scripts\activate
# On Mac/Linux use: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

*The frontend will be available at `http://localhost:3000` and the API at `http://localhost:8000`.*

---

## ⚙️ Environment Setup

You need to provide your API keys to unleash the full power of Omni Copilot. Reference the following example files:

*   `frontend/.env.example` -> Copy to `frontend/.env`
*   `backend/.env.example`  -> Copy to `backend/.env`

*(See [Detailed Integrations Guide](#-production-integrations) below for setting up OAuth keys)*

---

## 🔌 Production Integrations (OAuth Setup)

Omni Copilot supports real, production-grade OAuth connection flows.

### 1. Frontend Configuration (`frontend/.env`)
Set the following keys:
- `NEXTAUTH_SECRET` (Use a strong random string)
- `NEXTAUTH_URL=http://localhost:3000`
- `BACKEND_API_URL=http://localhost:8000`
- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`

### 2. Backend Configuration (`backend/.env`)
Set the following keys:
- `FRONTEND_APP_URL=http://localhost:3000`
- `OAUTH_REDIRECT_BASE_URL=http://localhost:3000`
- Provide `CLIENT_ID` & `CLIENT_SECRET` for active integrations (Google, Slack, Discord, Notion, GitHub).
- `DEFAULT_MODEL={your-preferred-model}` (e.g., `llama-3.3-70b-versatile` via Groq)
- `JWT_SECRET` (Strong random string)

### 3. Provider Console Configuration
When generating OAuth clients, ensure you whitelist these Callback URIs. We use the frontend to proxy callbacks to the backend securely.

**Google Cloud Console**
*   `http://localhost:3000/api/integrations/gmail/callback`
*   `http://localhost:3000/api/integrations/gcal/callback`
... *(and similarly for Drive, Sheets, Forms, Meet)*

**GitHub**
*   `http://localhost:3000/api/integrations/github/callback`

### 4. Required Google OAuth Scopes
If utilizing Google Workspace tools, make sure to add the following scopes in the Google Cloud OAuth Consent Screen:
- `openid`, `email`, `profile`
- `.../auth/gmail.readonly`, `.../auth/gmail.send`
- `.../auth/calendar`, `.../auth/spreadsheets`
- `.../auth/drive.file`, `.../auth/drive.readonly`

---

## 🗄️ Database Management (Prisma)

To pull in updates, generate the Prisma client, and push the schema to your database, simply run from the `frontend` folder:

```bash
npx prisma generate --config prisma.config.ts
npx prisma db push --config prisma.config.ts
npx prisma studio --config prisma.config.ts
```

*This automatically boots up Prisma Studio, a visual editor for your database.*

---

<div align="center">
  <b>Built with ❤️ for a smarter, unified workflow.</b>
</div>
