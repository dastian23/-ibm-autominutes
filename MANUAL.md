# IBM AutoMinutes — User Manual & Setup Guide

## Table of Contents

1. [Introduction](#1-introduction)
2. [Prerequisites](#2-prerequisites)
3. [Setup & Configuration](#3-setup--configuration)
   - 3.1 Database Setup
   - 3.2 Backend Setup
   - 3.3 Frontend Setup
   - 3.4 Ollama Setup
4. [User Guide](#4-user-guide)
   - 4.1 Authentication
   - 4.2 Meetings
   - 4.3 AI Actions
   - 4.4 Tasks & Participants
   - 4.5 Chat
   - 4.6 Reprocess
5. [Troubleshooting](#5-troubleshooting)

---

## 1. Introduction

IBM AutoMinutes is a meeting management application that uses AI (Ollama + Qwen 2.5) to automatically extract action items, participants, and summaries from meeting transcripts.

The application consists of:
- **Backend** — Spring Boot 3.4 REST API with PostgreSQL database
- **Frontend** — Next.js 15 web application (dark-themed UI)
- **AI** — Local LLM via Ollama (Qwen 2.5 3B model)

---

## 2. Prerequisites

Before you begin, make sure you have the following installed:

| Tool | Version | Purpose |
|------|---------|---------|
| [Java JDK](https://adoptium.net/) | 21+ | Runs the Spring Boot backend |
| [Node.js](https://nodejs.org/) | 18+ | Runs the Next.js frontend |
| [PostgreSQL](https://www.postgresql.org/download/) | 15+ | Database |
| [Ollama](https://ollama.com/) | Latest | Local AI model server |
| [Git](https://git-scm.com/) | Latest | Version control |

---

## 3. Setup & Configuration

### 3.1 Database Setup

1. Install PostgreSQL and start the service.

2. Create a database named `autominutes`:

   ```bash
   psql -U postgres
   CREATE DATABASE autominutes;
   \q
   ```

3. The database schema is created automatically by Hibernate (`ddl-auto=update`), so no manual SQL is needed.

### 3.2 Backend Setup

1. Navigate to the backend directory:

   ```bash
   cd backend/autominutes
   ```

2. Create the environment file by copying the template:

   ```bash
   cp ../../.env.example .env
   ```

   Or create `backend/autominutes/.env` manually with your values:

   ```env
   DB_URL=jdbc:postgresql://localhost:5432/autominutes
   DB_USERNAME=postgres
   DB_PASSWORD=your_password

   JWT_SECRET=your-secret-key-at-least-256-bits
   JWT_EXPIRATION=86400000

   MAIL_USERNAME=your_mailtrap_username
   MAIL_PASSWORD=your_mailtrap_password
   ```

3. Run the backend:

   ```bash
   ./mvnw spring-boot:run
   ```

   The server starts at `http://localhost:8080`.

### 3.3 Frontend Setup

1. Navigate to the frontend directory:

   ```bash
   cd frontend/autominutes
   ```

2. Create the environment file:

   ```bash
   cp ../../.env.example .env.local
   ```

   Or create `frontend/autominutes/.env.local`:

   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Run the frontend:

   ```bash
   npm run dev
   ```

   The app opens at `http://localhost:3000`.

### 3.4 Ollama Setup

1. Install Ollama and start the service.

2. Pull the AI model:

   ```bash
   ollama pull qwen2.5:3b
   ```

3. Verify it is running:

   ```bash
   ollama list
   ```

   You should see `qwen2.5:3b` in the list.

4. The backend connects to Ollama at `http://localhost:11434` (default).

---

## 4. User Guide

### 4.1 Authentication

**Register**
1. Open `http://localhost:3000` in your browser.
2. Click **Register** and fill in your name, email, and password.
3. You are automatically logged in after registration.

**Login**
1. Click **Login** and enter your email and password.
2. Upon success, you are redirected to the meetings list.

**Forgot Password**
1. Click **Forgot Password** on the login page.
2. Enter your email address.
3. A password reset link is sent to your email (requires SMTP configuration).

### 4.2 Meetings

**View Meetings**
- The home page shows a list of all your meetings.
- Each card displays the meeting title, date, and participant count.

**Create a Meeting**
1. Click **New Meeting**.
2. Enter the meeting title.
3. Click **Create**.
4. You are redirected to the meeting detail page.

**Edit Meeting Title**
- Click the pencil icon next to the meeting title to edit it.
- Changes are saved automatically.

**Delete a Meeting**
- Click **Delete** on a meeting card to permanently remove it.

### 4.3 AI Actions

After creating a meeting, the AI analyzes the transcript and produces:

1. **Action Items** — Tasks extracted from the meeting, each with:
   - Assignee
   - Description
   - Deadline (if mentioned)

2. **Participants** — People mentioned in the meeting

3. **Summary** — A brief AI-generated summary

The AI results appear automatically after the meeting is created. Processing may take a moment depending on your hardware.

### 4.4 Tasks & Participants

**Edit a Task**
1. Click on any task to expand it.
2. Modify the description text directly.
3. Use the dropdown to change the assignee.
4. Changes are saved automatically.

**View Participants**
- Participants are listed in the sidebar.
- Names are extracted from the transcript by the AI.

### 4.5 Chat

Each meeting has a real-time chat feature.

1. Open a meeting.
2. Click the **Chat** icon to open the chat panel.
3. Type a message and press Enter to send.
4. Messages appear in real time for all connected users.

The chat uses WebSocket for instant communication. No page refresh is needed.

### 4.6 Reprocess

If the AI results are incorrect or incomplete, you can reprocess the meeting:

1. Open the meeting.
2. Click **Reprocess** (refresh icon).
3. The AI re-analyzes the transcript and generates new results.
4. Previous results are replaced.

Note: Reprocess only retries if the AI service failed due to connection issues or timeouts. If the AI returned results (even imperfect ones), no retry is attempted.

---

## 5. Troubleshooting

| Problem | Possible Cause | Solution |
|---------|---------------|----------|
| Backend won't start | PostgreSQL not running | Start PostgreSQL service |
| "Connection refused" | Ollama not running | Start Ollama with `ollama serve` |
| AI returns no results | Model not pulled | Run `ollama pull qwen2.5:3b` |
| Frontend shows blank page | Backend not running | Start backend on port 8080 |
| Chat not connecting | WebSocket endpoint wrong | Check `NEXT_PUBLIC_API_BASE_URL` |
| Login returns 401 | Wrong credentials | Reset password or register again |
| 403 on API calls | JWT token expired | Log out and log in again |
| Email not sending | SMTP not configured | Set `MAIL_USERNAME` and `MAIL_PASSWORD` |
