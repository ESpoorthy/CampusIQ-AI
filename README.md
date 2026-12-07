# CampusIQ

<p align="center">
  <strong>Your campus. Your learning. Your next step.</strong><br />
  An AI-powered college companion for academic support, student services, career exploration, and engineering learning.
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5%2B-3178C6?logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" />
  <img alt="Firebase" src="https://img.shields.io/badge/Firebase-Auth%20%7C%20Firestore-FFCA28?logo=firebase&logoColor=222" />
  <img alt="Google Gemini" src="https://img.shields.io/badge/AI-Google%20Gemini-8E75B2?logo=googlegemini&logoColor=white" />
</p>

CampusIQ brings everyday campus information and personalized learning into one authenticated workspace. Students can ask questions grounded in institutional documents, manage campus activities, explore career pathways, and use an engineering-focused Learning Hub. Faculty and administrators have role-aware tools for managing campus information and support workflows.

> **Project status:** Active development. See the verification commands below and the latest audit notes before treating any deployment as production-ready.

---

## Contents

- [What CampusIQ offers](#what-campusiq-offers)
- [Platform modules](#platform-modules)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Environment configuration](#environment-configuration)
- [Available scripts](#available-scripts)
- [API overview](#api-overview)
- [Authentication, data, and security](#authentication-data-and-security)
- [Testing and verification](#testing-and-verification)
- [Project documentation](#project-documentation)
- [Contributing](#contributing)

---

## What CampusIQ offers

CampusIQ is organized around four connected areas:

| Area | Purpose |
| --- | --- |
| **AI College Assistant** | Answers campus and academic questions using retrieved institutional knowledge, with source-aware responses and explicit handling of missing information. |
| **Student Services** | Brings academic information, announcements, events, support tickets, and learning resources into one workspace. |
| **Career Navigator** | Helps students explore career paths, understand skill gaps, compare matches, and build a phased learning roadmap. |
| **Engineering Learning Hub** | Provides engineering subject discovery, a guided AI tutor, interactive practice, flashcards, and personal learning progress. |

## Platform modules

### 1. AI College Assistant

- Conversational assistant powered by Google Gemini.
- Retrieval-Augmented Generation (RAG) over institutional documents.
- Document text extraction for PDF, DOCX, TXT, Markdown, and CSV inputs.
- Chunking, prompt-injection pattern sanitization, and semantic embeddings.
- Hybrid retrieval support and source citations with confidence indicators.
- Guardrails against inventing institutional facts such as dates, fees, policies, and contact details.

### 2. Student Services

- Academic information and attendance/exam views.
- Announcements with read tracking.
- Events and placement-drive registration.
- Department support tickets with threaded conversations and status lifecycle.
- Searchable academic resource library.

### 3. AI Career Navigator

- Career recommendations across 15 career paths.
- Assessment of academic stream, technical skills, programming languages, study pace, and aptitude dimensions.
- Explainable match rationales and skill-gap analysis.
- Side-by-side career comparison.
- Customizable, seven-phase learning roadmaps.

Career compatibility values are estimates to support exploration; they are not guarantees of admission, employment, or placement.

### 4. Engineering Learning Hub

A native part of the CampusIQ authenticated workspace, adapted from the standalone [AI-For-Engineers](https://github.com/ESpoorthy/AI-For-Engineers) project.

| Route | Experience |
| --- | --- |
| `/learning` | Learning Hub overview |
| `/learning/ai-for-engineers` | Engineering learning dashboard |
| `/learning/subjects` | Explore 19 subjects across seven engineering branches, plus M1–M4 mathematics curriculum |
| `/learning/tutor` | Engineering tutor with structured explanations, steps, concepts, verification, and tips |
| `/learning/games` | Step Builder, Concept Matcher, Formula Quest, and Visual Solver |
| `/learning/flashcards` | Topic-organized engineering and mathematics flashcards |
| `/learning/progress` | Personal activity, subject engagement, and learning history |

The tutor supports Markdown and mathematical notation. Voice input is available where supported by the browser. Camera functionality is preview/capture oriented; it should not be interpreted as a fully implemented visual problem-solving pipeline.

Learning activity is scoped to the signed-in account in Firestore. Existing standalone demo metrics are not imported as real student progress.

---

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4 |
| Routing and UI | React Router v7, Motion, Lucide React |
| Data visualization | Recharts |
| AI and language models | Google Gemini via `@google/genai` |
| Backend | Node.js, Express |
| Authentication | Firebase Authentication; server-side Firebase ID-token verification |
| Database | Cloud Firestore with security rules |
| Document processing | `unpdf`, `mammoth`, text sanitization and chunking |
| Tutor rendering | React Markdown, remark plugins, KaTeX |

## Architecture

The browser uses Firebase Authentication for the signed-in session. Protected API requests send the Firebase ID token to the Express backend. The server verifies the token before processing protected requests and keeps the Gemini API key out of browser code.

```mermaid
flowchart TD
    U[Student / Faculty / Admin] --> FE[React + TypeScript workspace]
    FE --> AUTH[Firebase Authentication]
    FE --> API[Express API]
    API --> VERIFY[Verify Firebase ID token]
    VERIFY --> AI[Google Gemini]
    VERIFY --> DB[(Cloud Firestore)]
    API --> RAG[RAG document pipeline]
    RAG --> AI
    RAG --> DB
    FE --> DB
```

**Important boundaries**

- Firebase Authentication identifies the user.
- Express verifies Firebase ID tokens for protected server endpoints.
- Gemini calls are made from the server, not directly from the browser.
- Firestore rules enforce access at the database boundary; frontend route guards are not a substitute for security rules.
- Learning records are stored beneath the authenticated user's document path.

---

## Getting started

### Prerequisites

- Node.js compatible with the versions required by the installed Vite and TypeScript toolchain.
- npm.
- A Firebase project with Authentication and Cloud Firestore configured.
- A Google Gemini API key for AI-powered responses.

### 1. Clone the repository

```bash
git clone https://github.com/ESpoorthy/CampusIQ-AI.git
cd CampusIQ-AI
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the environment

Create a local `.env` file using the example:

```bash
cp .env.example .env
```

Set the values required by your runtime. Never commit real secrets.

### 4. Start the development server

```bash
npm run dev
```

The Express server and Vite development middleware run together on port `3000` by default. Open [http://localhost:3000](http://localhost:3000).

---

## Environment configuration

The repository includes an `.env.example` file.

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Server-side key used for Gemini-powered features. Keep it out of client-side code and version control. |
| `APP_URL` | Runtime application URL, used by the hosted environment for application links and related configuration. |

Firebase client configuration is initialized by the application's Firebase setup. Configure Firebase Authentication providers, authorized domains, and Firestore for the environment where the app is running.

**Do not paste credentials into source files or commit a populated `.env` file.** For hosted AI Studio environments, follow the platform's Secrets configuration rather than relying on a local environment file.

---

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Express + Vite development server |
| `npm start` | Start the application server |
| `npm run build` | Create the production frontend build |
| `npm run preview` | Preview the Vite production build |
| `npm run lint` | Run the TypeScript compiler in no-emit mode |
| `npm test` | Run the Vitest test suite |
| `npm run lint:rules` | Lint Firestore security rules |
| `npm run clean` | Remove generated build/server output |

---

## API overview

The OpenAPI document is served at:

`GET /api/docs/openapi.json`

| Method | Endpoint | Authentication | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Backend health and AI configuration status; does not return secrets |
| `POST` | `/api/rag/ingest` | Required | Extract, sanitize, chunk, and embed submitted knowledge documents |
| `POST` | `/api/rag/embed-query` | Required | Generate an embedding for a retrieval query |
| `POST` | `/api/chat/ask` | Required | Generate a grounded assistant response using retrieved institutional context |
| `POST` | `/api/career/recommend` | Required | Evaluate career matches and generate skill-gap/roadmap information |
| `POST` | `/api/learning/answer` | Required | Generate a structured engineering tutor response |

Protected endpoints expect a Firebase ID token in the request:

```http
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

The backend applies authentication and rate limiting to protected AI endpoints. Refer to the server implementation and OpenAPI document for request/response details.

---

## Authentication, data, and security

Security is enforced across the client, server, and database layers.

- **Server-side AI credentials:** Gemini API keys are read by the server and must never be exposed in browser bundles.
- **Verified API identity:** Protected Express endpoints verify Firebase ID tokens.
- **Role-aware access:** Student, faculty, and administrator capabilities are governed by the application's role model and Firestore rules.
- **Private profile data:** Sensitive student profile fields are isolated under `/users/{userId}/private/profile`.
- **Owner-scoped learning data:** Learning records use `/users/{uid}/learning/{entryId}`; rules restrict access to the account owner.
- **Append-only learning records:** Learning record updates are denied by the current rules; owners may delete their own records.
- **Document handling:** Uploaded knowledge documents pass through text extraction, sanitization, and chunking before retrieval use.
- **Institutional grounding:** The college assistant is instructed not to fabricate institutional facts when verified source material is unavailable.

Security rules must be tested against the Firebase Emulator Suite before a production release. A successful frontend build or static rules lint does not prove database authorization behavior.

---

## Testing and verification

Run the checks locally:

```bash
npm run lint
npm test
npm run lint:rules
npm run build
```

For changes involving Firestore authorization, also run emulator-based tests with authenticated, unauthenticated, verified, unverified, owner, and cross-user contexts.

Before release, manually verify:

- Sign-in, sign-out, and protected route behavior.
- Student, faculty, and administrator access boundaries.
- Cross-user Firestore isolation.
- AI endpoint authentication, rate limiting, and fallback behavior.
- Learning Hub navigation, games, flashcards, and progress persistence.
- Production environment configuration and deployed API connectivity.

Do not treat a passing unit-test suite as a substitute for end-to-end or emulator security testing.

---

## Project documentation

- [Design system and screen specifications](./docs/design-system.md)
- [Learning Hub source project](https://github.com/ESpoorthy/AI-For-Engineers)
- [Learning Hub license and attribution](./AI-For-Engineers-LICENSE)
- [OpenAPI specification](http://localhost:3000/api/docs/openapi.json) when running locally

---

## Contributing

Contributions and focused improvements are welcome.

1. Fork the repository.
2. Create a feature branch from the current development baseline.
3. Keep changes scoped and include tests for behavior changes.
4. Run the lint, test, rules-lint, and build commands.
5. Open a pull request with a concise summary, implementation notes, and verification results.

For security-sensitive changes, include the relevant Firestore rules and emulator test coverage in the pull request.

---

<p align="center">
  Built to make campus information easier to access, learning more interactive, and career exploration more actionable.
</p>
