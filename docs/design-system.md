# CampusIQ — Figma-Ready Design System & Screen Specification

> Note: Direct Figma API integration is not active in this workspace. No external Figma file was created; this specification defines the exact design tokens, typography hierarchy, layout grids, component variants, and screen-by-screen wireframe structures used to build the production UI.

---

## 1. Color Tokens (60-30-10 Distribution)

| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0B1020` | Primary viewport background (Midnight Navy) |
| `--bg-surface` | `#111A2E` | Structural panels, sidebar, primary cards |
| `--bg-elevated` | `#16213A` | Hover states, modal surfaces, active row highlights |
| `--border-hairline` | `rgba(148, 163, 184, 0.14)` | 1px subtle card and table dividers |
| `--accent-violet` | `#8B5CF6` | Primary CTAs, active navigation indicators, focus rings |
| `--accent-cyan` | `#22D3EE` | Data series, semantic match highlights, RAG source cues |
| `--accent-lavender` | `#C4B5FD` | Soft typographic emphasis and secondary links |
| `--accent-success` | `#22C55E` | Resolved status, high compatibility, attendance nominal |
| `--accent-warning` | `#F59E0B` | Pending review, approaching deadlines |
| `--accent-danger` | `#EF4444` | Overdue, low confidence, destructive confirmation |
| `--text-primary` | `#F8FAFC` | Primary headings, body copy, table cells |
| `--text-secondary` | `#94A3B8` | Metadata, helper text, muted timestamps |

---

## 2. Typography & Scale

- **Display Font**: `Plus Jakarta Sans` (Weights: 500, 600, 700; `letter-spacing: -0.02em`)
- **Body Font**: `DM Sans` (Weights: 400, 500, 600; `line-height: 1.6`, measure `65ch–75ch`)
- **Monospace / Telemetry**: `JetBrains Mono` (`font-variant-numeric: tabular-nums`)

### Scale
- Hero Headline: `clamp(2.25rem, 4vw, 3.75rem)` (`text-balance`)
- Page Title: `1.5rem` (`24px`, Semibold)
- Section Heading: `1.125rem` (`18px`, Semibold)
- Body Copy: `0.9375rem` (`15px`)
- Metadata / Table Labels: `0.75rem–0.8125rem` (`12px–13px`, unboxed text separated by `·`)

---

## 3. Core Component Rules

1. **Zero-Pill Metadata**: Dates, categories, ticket statuses, and compatibility scores render as crisp text with inline `·` separators or structured status text paired with an explicit icon—never pill capsules.
2. **Single-Elevation Surfaces**: Cards use `bg-[#111A2E] border border-slate-400/15 rounded-xl` with zero nested card-in-card boxes and zero thick left accent borders.
3. **3-Zone Top Bar**: `[Brand Wordmark] — [4 single-line links] — [1 primary CTA]`.
4. **Sidebar Workspace Shell**: `260px` collapsible navigation rail on desktop (`1440px` baseline), drawer navigation on tablet/mobile (`>= 44px` touch targets).
5. **Motion Budget**: Transitions settle within `180ms–200ms` using `cubic-bezier(0.16, 1, 0.3, 1)` on compositor properties (`transform`, `opacity`).

---

## 4. Screen Specifications

1. **Landing Page (`/`)**: 3-zone header -> Hero split (`Your Campus. Your Future. One Intelligent Companion.` + interactive platform preview & architectural photography) -> Asymmetric 3-capability bento grid (`AI College Assistant`, `Smart Student Services`, `AI Career Navigator`) -> 3-step `Connect · Discover · Grow` workflow -> Grounded capabilities & FAQ -> Quiet footer.
2. **Authentication & Onboarding (`/auth`, `/onboarding`)**: Unified Google Sign-In + Role & Academic Onboarding form (`Student`, `Faculty`, `Admin` access tiers, department, degree, year, study preferences) and Profile Settings (`/profile`).
3. **Student Dashboard (`/dashboard`)**: Personalized greeting, 4-column tabular academic KPI strip, upcoming events & deadlines, unread announcements, recent AI chat threads, and career exploration summary.
4. **AI College Assistant (`/chat`)**: Split layout with persistent session sidebar (search, new chat, clear/delete), prompt starter bar, Markdown + code block message stream, RAG source citations with confidence disclosure (`High`, `Medium`, `No Verified Match`), copy & thumbs feedback controls.
5. **Student Services (`/academics`, `/announcements`, `/events`, `/tickets`, `/resources`)**: Course/attendance/exam overview, filterable announcements with read tracking, event registration, full support ticket thread lifecycle (`Submitted -> Under Review -> In Progress -> Resolved -> Closed`) with attachment support, and searchable resource library.
6. **AI Career Navigator (`/career`, `/career/assessment`)**: Multi-step progress-saved career assessment (14 dimensions + Likert questionnaire), hybrid rule + skill + Gemini-explained match cards with explicit *"Estimated Compatibility Score"* disclaimer, missing skill gaps, and customizable 7-phase learning roadmaps with interactive milestone checkboxes.
7. **Admin & Faculty Console (`/admin`, `/faculty`)**: Role-gated metrics, Recharts analytics (conversations, ticket resolution, career trends), Knowledge Base document uploader (PDF/DOCX/TXT chunking + Gemini embeddings), user role directory, announcement/event/resource publishers, ticket queue manager, and audit log viewer.
