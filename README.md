# IBM AutoMinutes

AutoMinutes is a full-stack meeting intelligence application that uses a **local AI model** (Ollama + Qwen 2.5) to automatically analyze meeting transcripts and extract structured information — action items, participants, summaries — without sending data to any external API or cloud service.

Unlike traditional meeting tools that record or transcribe, AutoMinutes starts from a raw text transcript and transforms it into organized, editable business data. Every extraction is performed entirely offline by a local LLM running on the user's machine.

---

## The Problem

After a meeting, someone typically has to manually read through the conversation, identify who said what, pull out tasks with owners and deadlines, and write a summary. This is time-consuming, error-prone, and rarely done consistently. AutoMinutes automates this step by treating the transcript as input to an AI pipeline that outputs structured, database-backed records.

---

## How It Works

### Architecture Overview

```
┌──────────────┐     HTTP/WebSocket       ┌────────────────┐     HTTP POST    ┌──────────┐
│  Next.js 15  │ ◄──────────────────────► │  Spring Boot   │ ◄──────────────► │  Ollama  │
│  (Frontend)  │        localhost         │  3.4 (Backend) │    localhost     │  Qwen    │
└──────────────┘                          └───────┬────────┘     11434        │  2.5 3B  │
                                                  │                           └──────────┘
                                                  ▼
                                          ┌────────────────┐
                                          │   PostgreSQL   │
                                          └────────────────┘
```

### The AI Pipeline (End-to-End)

1. **Ingestion** — A user creates a meeting and pastes or uploads a transcript through the Next.js UI. The transcript is sent to the Spring Boot API and stored in PostgreSQL.

2. **Analysis** — The backend sends the transcript to the locally running Ollama instance using the Qwen 2.5 3B model. The AI is instructed via carefully engineered prompts to extract:

   - **Action items** — Each task is identified with its description, the person responsible (assignee), and any deadline mentioned in the conversation. The model is explicitly instructed to return names of people actually discussed in the meeting rather than placeholder text.
   - **Participants** — All individuals named or referenced during the meeting.
   - **Meeting summary** — A concise bullet-point summary of the discussion.

3. **Structuring** — The raw AI output is parsed from XML-like tags into structured Java objects and persisted in PostgreSQL rows (action results linked to meetings, participants linked via join tables).

4. **Presentation** — The frontend fetches the structured data and renders it in a dark-themed shadcn/ui interface. Each action item is displayed as an editable card with a dropdown to reassign ownership. Participants appear in a sidebar.

5. **Refinement** — Users can:
   - Edit any action item's text or assignee inline
   - Delete and regenerate AI output via the **Reprocess** button
   - Chat in real time with other meeting participants over WebSocket

### Key Design Decisions

- **Local AI only** — No data ever leaves the user's machine. All LLM inference runs on the local Ollama server. This makes the application suitable for organizations with data privacy requirements.

- **Stateless JWT auth** — The backend uses JSON Web Tokens for authentication. Sessions are stateless, and the API is secured per-endpoint.

- **Real-time chat** — Each meeting has a persistent chat channel powered by STOMP over WebSocket (SockJS). Messages are relayed through the backend and broadcast to all connected clients.

- **Retry with guardrails** — The reprocess mechanism retries AI analysis only when the failure is related to connection or timeout, not when the AI returned low-quality results. This prevents infinite retry loops.

---

## Repository Structure

```
ibm-autominutes-redevo/
├── backend/autominutes/          # Spring Boot REST API
│   └── src/main/java/com/redevo/autominutes/
│       ├── config/               # Security, CORS, WebSocket, JWT, Tomcat
│       ├── controller/           # REST endpoints for meetings, auth, files, actions
│       ├── dto/                  # Data transfer objects
│       ├── model/                # JPA entities (User, Meeting, ActionResult, etc.)
│       ├── repository/           # Spring Data JPA repositories
│       └── service/              # Business logic + AI integration (Ollama)
├── frontend/autominutes/         # Next.js 15 web application
│   ├── app/                      # App Router pages (login, meetings, meeting detail)
│   ├── components/               # React components (shadcn/ui)
│   ├── hooks/                    # Custom hooks (chat, actions, meetings)
│   ├── lib/                      # API client and shared utilities
│   └── store/                    # Zustand state management
├── .env.example                  # Environment variables template
├── MANUAL.md                     # Setup guide & user manual
└── README.md                     # This file
```

---

## Prerequisites (Summary)

- **Java 21+** — Backend runtime
- **Node.js 18+** — Frontend runtime
- **PostgreSQL 15+** — Database
- **Ollama** — Local AI server (pulls `qwen2.5:3b`)
- **Git** — Version control

For complete setup instructions and the user guide, see [MANUAL.md](MANUAL.md).
