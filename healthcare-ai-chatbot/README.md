# 🏥 MediAI – AI-Powered Healthcare Chatbot Platform

> A beginner-friendly full-stack web application where patients can ask health questions to an AI chatbot, check symptoms, and access emergency first-aid information.

![MediAI Banner](https://via.placeholder.com/1200x300/0a4a4a/ffffff?text=MediAI+Healthcare+AI+Platform)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [How to Connect MongoDB](#-how-to-connect-mongodb)
- [How to Get an OpenAI API Key](#-how-to-get-an-openai-api-key)
- [Testing the Chatbot](#-testing-the-chatbot)
- [Pages Overview](#-pages-overview)
- [API Endpoints](#-api-endpoints)
- [Screenshots](#-screenshots)
- [Resume Description](#-resume-description)
- [Disclaimer](#-disclaimer)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 AI Chatbot | Ask health questions and get AI-powered responses |
| 🩺 Symptom Checker | Select symptoms for a risk assessment |
| 🚨 Emergency Guide | First-aid steps for 6 critical emergencies |
| 📋 Query History | View and revisit past health questions (localStorage) |
| 🌐 REST API | Express backend with OpenAI integration |
| 🗄️ MongoDB Storage | Persistent storage for query history |
| 📱 Responsive Design | Works on all screen sizes |
| 🔄 Fallback Mode | Works without an API key (built-in responses) |

---

## 🛠 Tech Stack

**Frontend**
- HTML5, CSS3, Vanilla JavaScript
- Google Fonts (DM Serif Display + DM Sans)
- Fetch API for backend communication

**Backend**
- Node.js + Express.js
- OpenAI API (`gpt-3.5-turbo` model)
- CORS, dotenv

**Database**
- MongoDB (local) or MongoDB Atlas (cloud)
- Mongoose ODM

---

## 📁 Project Structure

```
healthcare-ai-chatbot/
│
├── frontend/
│   ├── index.html          ← Home page
│   ├── chatbot.html        ← AI Chat interface
│   ├── symptom.html        ← Symptom checker form
│   ├── emergency.html      ← Emergency first-aid info
│   ├── about.html          ← About page
│   ├── css/
│   │   └── style.css       ← All styles
│   └── js/
│       └── chatbot.js      ← Chat logic & API calls
│
├── backend/
│   ├── server.js           ← Main Express server
│   ├── routes/
│   │   └── chatbot.js      ← /api/chat, /api/history routes
│   ├── models/
│   │   └── query.js        ← MongoDB schema for queries
│   └── config/
│       └── db.js           ← MongoDB connection
│
├── package.json            ← Project metadata & dependencies
├── .env.example            ← Environment variable template
├── .gitignore              ← Git ignore rules
└── README.md               ← This file
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have these installed:
- **Node.js** (v16 or newer) → [Download](https://nodejs.org/)
- **MongoDB** (v6 or newer) → [Download](https://www.mongodb.com/try/download/community)
- A code editor like **VS Code** → [Download](https://code.visualstudio.com/)

### Step 1 – Clone or Download the Project

```bash
# If using git:
git clone https://github.com/yourusername/healthcare-ai-chatbot.git
cd healthcare-ai-chatbot

# Or just download the ZIP and extract it, then open a terminal in the folder
```

### Step 2 – Install Dependencies

```bash
npm install
```

This installs: `express`, `cors`, `dotenv`, `mongoose`, `openai`, and `nodemon`.

### Step 3 – Set Up Environment Variables

```bash
# Copy the example file
cp .env.example .env
```

Now open `.env` in your code editor and fill in your values:

```env
OPENAI_API_KEY=your_openai_api_key_here
MONGODB_URI=mongodb://localhost:27017/mediaidb
PORT=5000
```

> **Note:** The app works WITHOUT an OpenAI API key! It will use built-in health responses as a fallback.

### Step 4 – Start MongoDB (if using local MongoDB)

```bash
# On macOS / Linux:
mongod

# On Windows (run as Administrator):
net start MongoDB

# Or use MongoDB Atlas (see section below) – no local install needed!
```

### Step 5 – Start the Backend Server

```bash
# Development mode (auto-restarts when you change files):
npm run dev

# OR production mode:
npm start
```

You should see:
```
=================================
  🏥 MediAI Server Started!
=================================
  🌐 URL:      http://localhost:5000
  🔍 Health:   http://localhost:5000/health
  🤖 Chat API: http://localhost:5000/api/chat
=================================
```

### Step 6 – Open the Frontend

**Option A – Served by the backend (recommended)**
Just visit: **http://localhost:5000**

**Option B – VS Code Live Server**
1. Install the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension
2. Right-click `frontend/index.html` → "Open with Live Server"
3. It opens at `http://127.0.0.1:5500`

---

## 🍃 How to Connect MongoDB

### Option 1: Local MongoDB (Free, runs on your computer)

1. Download MongoDB Community Server from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Install it (default settings are fine)
3. Start the MongoDB service:
   ```bash
   # macOS with Homebrew:
   brew services start mongodb-community
   
   # Windows: MongoDB installs as a service automatically
   # Check services or run: net start MongoDB
   ```
4. Your `.env` should have: `MONGODB_URI=mongodb://localhost:27017/mediaidb`

### Option 2: MongoDB Atlas (Free Cloud Database – No install needed!)

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a **free M0 cluster**
4. Click **Connect** → **Drivers** → Copy the connection string
5. Replace `<password>` with your Atlas password
6. Add to your `.env`:
   ```
   MONGODB_URI=mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/mediaidb
   ```

> **Tip:** The app works even if MongoDB is not connected! It just won't save query history to the database.

---

## 🔑 How to Get an OpenAI API Key

1. Go to [platform.openai.com](https://platform.openai.com/api-keys)
2. Create an account or sign in
3. Click **+ Create new secret key**
4. Copy the key and paste it into your `.env` file

> **Cost:** OpenAI charges per API call. The `gpt-3.5-turbo` model is very affordable (~$0.001 per message). New accounts get free credits.

> **No key?** That's OK! The app has smart built-in responses for common health topics (fever, cough, headache, etc.) and will work without any API key.

---

## 🧪 Testing the Chatbot

### Via the Browser
1. Open `http://localhost:5000/chatbot.html`
2. Type a question like "What are symptoms of the common cold?"
3. Press Enter or click the send button

### Via the Terminal (curl)
```bash
# Test the chat API
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What should I do for a headache?"}'

# Check server health
curl http://localhost:5000/health

# Get query history
curl http://localhost:5000/api/history
```

### Sample Questions to Try
- "What are signs of high blood pressure?"
- "How much water should I drink daily?"
- "I have a fever and sore throat, what should I do?"
- "What foods boost the immune system?"
- "How can I improve my sleep?"

---

## 📄 Pages Overview

| Page | File | Description |
|---|---|---|
| Home | `index.html` | Introduction, features, how it works |
| AI Chatbot | `chatbot.html` | Full chat interface with history |
| Symptom Checker | `symptom.html` | 12-symptom form with risk assessment |
| Emergency | `emergency.html` | 6 emergency guides + hotlines |
| About | `about.html` | Mission, tech stack, disclaimer |

---

## 🔌 API Endpoints

| Method | Endpoint | Body | Description |
|---|---|---|---|
| `POST` | `/api/chat` | `{ message: "..." }` | Send a message, get AI reply |
| `GET` | `/api/history` | – | Get last 20 queries |
| `DELETE` | `/api/history` | – | Clear all saved queries |
| `GET` | `/health` | – | Server health check |

**Example Response from `/api/chat`:**
```json
{
  "reply": "For a headache, try resting in a dark room...",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## 📸 Screenshots

**Home Page**
- Hero section with teal gradient background, headline, and two CTA buttons
- Statistics strip showing platform usage numbers
- Feature cards grid (6 features) with hover animations
- "How It Works" 3-step section

**Chatbot Page**
- Chat window with dark teal header bar showing bot status
- Message bubbles (bot = white left-aligned, user = teal right-aligned)
- Quick question buttons for common topics
- Query history panel below the chat

**Symptom Checker Page**
- 12 clickable symptom checkboxes with visual selection states
- Age, duration, and severity inputs
- Color-coded result panel: Green (low risk), Yellow (moderate), Red (high/emergency)

**Emergency Page**
- Red gradient hero with emergency call button
- Dark teal hotlines strip with global emergency numbers
- 6 emergency cards (heart attack, stroke, burns, choking, head injury, anaphylaxis)

---

## 💼 Resume Description

**AI-Powered Healthcare Chatbot Web Platform** | *Full-Stack Developer*

> Designed and built a complete multi-page healthcare web platform integrating OpenAI's GPT-3.5 API to answer patient health queries in real time. Features include an interactive AI chatbot, a 12-symptom risk-assessment tool with color-coded results, emergency first-aid guides, and persistent query history via MongoDB. Built with a Node.js/Express REST API backend, responsive HTML/CSS/JavaScript frontend, and intelligent fallback responses for offline use.

**Key technical highlights:**
- RESTful API design with Express.js (POST, GET, DELETE endpoints)
- OpenAI API integration with system prompt engineering for safe health responses
- MongoDB/Mongoose ODM for persistent data storage
- Client-side localStorage for session history
- Responsive CSS with custom design system (CSS variables, animations)
- Error handling and graceful degradation (works without API key or database)

---

## ⚕️ Disclaimer

> **MediAI is NOT a medical device and does NOT provide medical diagnosis, treatment, or advice.**
>
> This project is built for **educational purposes** to demonstrate full-stack web development and AI integration. The information provided by the AI chatbot is general wellness information only and should **never** replace consultation with a qualified healthcare professional.
>
> In case of a medical emergency, always call your local emergency number (112, 911, etc.) immediately.

---

## 📝 License

MIT License – Free to use for educational and personal projects.

---

*Built with ❤️ as a student full-stack project demonstrating AI, Node.js, MongoDB, and responsive web design.*
