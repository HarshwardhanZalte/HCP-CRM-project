# HCP CRM — AI-First Healthcare Interaction Logger

A full-stack CRM application for logging doctor visits and meetings. Sales reps can log interactions via a structured form **or** by chatting naturally with an AI assistant. Both methods create the same database record.

---

## 🏗️ Architecture Overview

```
┌─────────────────────┐         ┌────────────────────────────┐
│   React Frontend    │  HTTP   │      FastAPI Backend       │
│  (Vite + Redux)     │◄───────►│  (Python + SQLAlchemy)     │
│  Port: 5173         │         │  Port: 8000                │
└─────────────────────┘         └────────────┬───────────────┘
                                             │
                                 ┌───────────▼───────────┐
                                 │   PostgreSQL          │
                                 │   Tables:             │
                                 │   - hcps              │
                                 │   - interactions      │
                                 │   - materials         │
                                 │   - samples           │
                                 └───────────────────────┘
                                             │
                                 ┌───────────▼───────────┐
                                 │   LangGraph Agent     │
                                 │   - LLM               │
                                 │   - 5 Tools           │
                                 └───────────────────────┘
```

---

## ⚙️ Setup Instructions

### Step 1 — Set Up the Backend

```bash
cd backend

# Create and activate a virtual environment
python -m venv venv

# Windows
venv\Scripts\activate

# Mac/Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

Create your `.env` file:
```bash
cp .env.example .env
```

Edit `.env` with your actual values:
```
DATABASE_URL=postgresql://neondb_owner:YOUR_PASSWORD@YOUR_HOST/neondb?sslmode=require
GROQ_API_KEY=gsk_YOUR_KEY_HERE
```

Start the backend:
```bash
uvicorn app.main:app --reload --port 8000
```

Visit: http://localhost:8000 → Should see `{"status": "ok"}`
API Docs: http://localhost:8000/docs

---

### Step 2 — Set Up the Frontend

```bash
cd frontend
npm install
npm run dev
```

Visit: http://localhost:5173

---

## 🤖 How the AI Works

### LangGraph Flow (4 nodes)

```
User Types Message
      ↓
[Node 1] understand_input
   - Classifies intent: log / edit / lookup / followup / sentiment
      ↓
[Node 2] select_and_run_tool
   - log      → LogInteractionTool (extract + save)
   - edit     → EditInteractionTool (update record)
   - lookup   → HCPLookupTool (search history)
   - followup → FollowupSuggestionTool (recommend actions)
   - sentiment → SentimentAnalysisTool (detect mood)
      ↓
[Node 3] format_response
   - Formats tool output into friendly text
   - Generates follow-up suggestions if logging
      ↓
Returns to Frontend:
   - message (chat reply)
   - extracted_data (auto-fills the form)
   - meeting_summary
   - follow_up_suggestions
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/hcp` | List all HCPs |
| GET | `/hcp/{id}` | Get one HCP |
| GET | `/hcp/search?name=` | Search HCPs by name |
| POST | `/hcp` | Create new HCP |
| GET | `/interaction` | List all interactions |
| GET | `/interaction/{id}` | Get one interaction |
| POST | `/interaction` | Create interaction |
| PUT | `/interaction/{id}` | Update interaction |
| DELETE | `/interaction/{id}` | Delete interaction |
| POST | `/chat` | Send message to AI agent |
| POST | `/voice` | Voice input (text fallback) |

---
## 💻 Output
#### Interaction
![Interaction](output/interaction.png)

#### Logging From and AI
![Log](output/log.png)

#### HCPs
![HCP](output/hcp.png)
