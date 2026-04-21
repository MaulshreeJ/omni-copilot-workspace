# 🌸 Welcome to Omni Copilot: Friend's Setup Guide!

Hello! You've received a "Hello Kitty Core" version of Omni Copilot—a universal AI orchestrator. Here is how to get it running on your laptop! ✨🍼✨

---

## 🎀 Prerequisites
Before we start, make sure you have these installed:
1. **Node.js (v18+)**: [Download here](https://nodejs.org/)
2. **Python (3.10+)**: [Download here](https://www.python.org/)
3. **VS Code** (Optional but recommended!)

---

## 🍬 Step 1: Prep the Environment
Since private keys aren't included for safety, you need to set up your own `.env` files.

### 🏠 Frontend
1. Go to the `frontend/` folder.
2. Copy `.env.example` and rename the copy to `.env`.
3. Open `.env` and fill in:
   * `NEXTAUTH_SECRET`: Just type some random long string.
   * `NEXTAUTH_URL`: `http://localhost:3000`

### 🧪 Backend
1. Go to the `backend/` folder.
2. Copy `.env.example` and rename the copy to `.env`.
3. Open `.env` and fill in:
   * `GROQ_API_KEY`: Get one for free at [Groq Console](https://console.groq.com/).
   * `JWT_SECRET`: Just type some random long string.

---

## 👟 Step 2: Run the Magic
Open two terminals (or use VS Code).

### 🎨 Start the Frontend
```bash
cd frontend
npm install
npm run dev
```

### 🧠 Start the Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate    # On Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

---

## 🐙 Step 3: Google Magic (The Cloud Part)
To enable Gmail, Calendar, etc., you need a Google Cloud Project:
1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create a **New Project**.
3. Enable **Gmail API**, **Google Calendar API**, and **Google Sheets API**.
4. Go to **APIs & Services** -> **OAuth consent screen** and set it up as "External".
5. Go to **Credentials** -> **Create Credentials** -> **OAuth client ID**.
   * Application type: Web application
   * Authorized redirect URIs:
     * `http://localhost:8000/api/integrations/gmail/callback`
     * `http://localhost:8000/api/integrations/gcal/callback`
6. Copy your **Client ID** and **Client Secret** into both `frontend/.env` and `backend/.env`.

---

### ✨ You're all set! ✨
Visit `http://localhost:3000` and enjoy the sweet AI Orchestrator bby! 🌷🍭💖
