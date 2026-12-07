# CampusIQ — Intelligent College Assistant, Student Services & Career Navigator

CampusIQ is a full-stack, role-based college assistance platform combining:
1. **Grounded AI College Chatbot (RAG)** powered by Google Gemini (`gemini-4-hydrogen` + `gemini-embedding-2`) with PDF/DOCX/TXT ingestion, prompt-injection sanitization, hybrid semantic + lexical retrieval, source citations, and explicit anti-hallucination guardrails.
2. **Student Assistance & Campus Services** including Academics/Attendance/Exam schedules, Announcements with read tracking, Events & Placement Drive registrations, Department Support Tickets (`Submitted` -> `Under Review` -> `In Progress` -> `Resolved` -> `Closed`) with threaded replies, and a searchable Academic Resource Library.
3. **AI Career Recommendation & Roadmap Engine** evaluating 15 career paths across academic stream, technical skills, programming languages, study pace, and 7 aptitude dimensions—complete with explainable rationales, skill gap analysis, side-by-side comparison, and customizable 7-phase learning roadmaps.

> **Design System Note:** Direct Figma editor integration was unavailable in this environment, so a complete Figma-ready specification (design tokens, typography scale, spacing grids, component specs, and screen wireframes) is documented in [`docs/design-system.md`](./docs/design-system.md).

---

## Architecture

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion (`motion/react`), Lucide React, Recharts, React Router v7, React Markdown (`remark-gfm`).
- **Backend (`server.ts` & `server/`):** Node.js + Express serving Vite middleware in development and `dist/` in production on port `3000`. All Gemini API calls run exclusively server-side and require verified Firebase ID tokens (`Authorization: Bearer <token>`).
- **Database & Auth:** Firebase Authentication (Google Workspace / Google Sign-In) + Cloud Firestore with strict field-level security rules (`firestore.rules`), PII isolation (`/users/{userId}/private/profile`), and immutable audit logging (`audit_logs`).

---

## Environment Variables

Configure these variables in the runtime environment (see `.env.example`, never commit real secrets):

- `GEMINI_API_KEY`: Server-side Google Gemini API key (configured via Settings > Secrets in AI Studio).
- `APP_URL`: Runtime URL where the applet is hosted.

---

## API Endpoints (`/api/*`)

OpenAPI specification is available at `GET /api/docs/openapi.json`.

- `GET /api/health` — Returns backend readiness and whether `GEMINI_API_KEY` is configured (no secrets exposed).
- `POST /api/rag/ingest` — Authenticated multipart/text endpoint that extracts PDF (`unpdf`), DOCX (`mammoth`), or TXT/MD/CSV text, neutralizes prompt-injection patterns, chunks text, and generates Gemini embeddings.
- `POST /api/rag/embed-query` — Authenticated endpoint generating a query vector for hybrid semantic search.
- `POST /api/chat/ask` — Authenticated RAG endpoint generating grounded Markdown answers with citations and confidence scoring.
- `POST /api/career/recommend` — Authenticated hybrid career scoring engine computing top 5 career paths, skill gaps, 7-phase roadmaps, and Gemini-assisted rationales.

---

## Running Locally & Verification

```bash
# Install dependencies
npm install

# Start development server (Express + Vite on port 3000)
npm run dev

# Run automated test suite (Vitest)
npm test

# Validate Firestore security rules
npm run lint:rules

# Typecheck & lint
npm run lint

# Build production bundle
npm run build
```

---

## Security & Privacy Highlights

- **Zero Client-Side AI Keys:** `GEMINI_API_KEY` is read strictly inside `server/gemini.ts`.
- **Token Verification & Rate Limiting:** All `/api/rag/*`, `/api/chat/*`, and `/api/career/*` endpoints enforce `requireAuth` (`firebase-admin/auth` `verifyIdToken`) and per-user sliding-window rate limits.
- **Role-Based Access Control (RBAC):** Self-registration creates `STUDENT` profiles only (except the configured bootstrap Admin email), preventing client-side privilege escalation.
- **PII Isolation:** Personal student details (`email`, `rollNumber`, `phone`, `cgpa`) live in `/users/{userId}/private/profile` accessible only to the account owner and verified Admins.
- **Prompt Injection Defense:** Uploaded documents are sanitized before chunking and wrapped inside `<verified_college_document>` XML isolation tags.

---

## Learning Hub

CampusIQ includes a protected, native Learning Hub for the AI for Engineers learning experience. It uses the existing React Router workspace, Firebase Authentication, design system, server-side Gemini configuration, and Firestore owner data. The standalone AI-For-Engineers project remains independent.

### Routes

- `/learning` and `/learning/ai-for-engineers` — Engineering learning dashboard.
- `/learning/subjects` — Search/filter 19 engineering subjects, seven branches, and M1–M4 mathematics curriculum.
- `/learning/tutor` — Engineering tutor with structured solutions, steps, concepts, verification, tips, confidence, Markdown/LaTeX, voice input, and camera capture.
- `/learning/games` — Step Builder, Concept Matcher, Formula Quest, and Visual Solver.
- `/learning/flashcards` — Original topic-organized engineering and mathematics flashcards with resume position.
- `/learning/progress` — User activity chart, subject activity, and history with honest empty states.

### Backend and data model

`POST /api/learning/answer` verifies the Firebase ID token, validates question and subject lengths, rate limits by user, and calls the existing server-side Gemini client. It also supplies relevant snippets from the original built-in engineering knowledge base. No AI keys are sent to the browser. Existing campus chat and its Firestore sessions are unchanged.

Learning records use `users/{uid}/learning/{entryId}`. Records include activity, subject exploration, flashcard position, game result, achievement, or tutor chat message. Firestore rules require a verified owner, limit record fields and sizes, deny updates, and do not allow a client to choose another user's path. Old standalone demo profile metrics are not imported.

### Local development and verification

Use the same environment and commands as the rest of CampusIQ. `GEMINI_API_KEY` enables tutor responses. Install dependencies with `npm install`, run `npm run dev`, and use `npm run build`, `npm run lint`, `npm test`, and `npm run lint:rules` for checks.

Original AI-For-Engineers knowledge-base and flashcard material is adapted under the MIT License; the attribution and license notice are preserved in [`AI-For-Engineers-LICENSE`](./AI-For-Engineers-LICENSE). The standalone source repository was not modified.
