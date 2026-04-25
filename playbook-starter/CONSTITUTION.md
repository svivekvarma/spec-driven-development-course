# PlayBook — Project Constitution

> Version: 1.0 | Status: Draft — complete all sections before writing any code

---

## Mission

PlayBook is a team management tool for rec league sports coaches.
Coaches manage their roster, schedule practice drills, and coordinate game-day logistics.

**Target users:** Rec league coaches, assistant coaches, players
**Core value proposition:** Replace the group chat and the spreadsheet for sports teams
**Success metric for MVP:** A coach can run a full practice week using only PlayBook

---

## Tech Stack

| Layer | Technology | Version | Notes |
|-------|-----------|---------|-------|
| Language | TypeScript | 5.x | strict mode |
| Framework | Next.js | 14 (App Router) | |
| Database | PostgreSQL | 15 | via Supabase |
| ORM | Prisma | 5 | |
| Auth | Clerk | 5 | JWT-based |
| Styling | Tailwind CSS | 3 | + shadcn/ui new-york |
| Hosting | Vercel | — | |
| Testing | Vitest + supertest | 1.x | API integration tests |

**Package manager:** npm
**Node version:** 20.x

---

## Design System

Color palette: dark athletic feel — coaches want fast, legible data
- primary (nav/headers):  slate-900  (#0F172A)
- accent (CTAs/badges):   amber-500  (#F59E0B)
- status-planned:         slate-100 text slate-700
- status-active:          amber-100 text amber-700
- status-done:            emerald-100 text emerald-700
- destructive:            red-600

Typography: Inter (next/font/google), mobile-first sizing
Layout: dark sidebar 240px on desktop, bottom tab nav on mobile
Max content width: 1200px
Component library: shadcn/ui (new-york variant)
Icons: lucide-react only — no other icon library

Interaction patterns:
- Create/edit forms: Sheet (slide-over), not Dialog
- Destructive actions: inline confirm, not Dialog
- Success feedback: Toast (bottom-right, 4s auto-dismiss)
- Loading states: Skeleton on first load, spinner on submit

---

## Domain Vocabulary

Use these terms exactly — no synonyms anywhere in the codebase:

- **Team:** a sports team in a rec league
- **Season:** a period of games/practices (e.g., "Fall 2024")
- **Drill:** a practice exercise — NOT "task", NOT "activity"
- **Roster:** the list of players on a team
- **Coach:** user with HEAD_COACH or ASSISTANT_COACH role
- **Player:** standard roster member

Status values: `planned` | `active` | `done` (lowercase, always these three)
Drill types: `CONDITIONING` | `SKILL` | `TACTICAL` | `SCRIMMAGE` | `WARMUP` | `COOLDOWN` | `OTHER`

---

## Architecture Decisions

> Fill in each decision before writing any code. Include the *why* — it helps the agent handle edge cases you didn't anticipate.

### Data Fetching Strategy
**Decision:** [e.g., Server components for all page data / REST API / mix]
**Why:** [Your reason]
**Rule for agent:** [Exact instruction]

### API Layer
**Decision:** [e.g., REST API under /api/v1/ for external consumers]
**Why:** [Your reason]
**Rule for agent:** [Exact instruction]

### Authentication
**Decision:** Clerk (already configured)
**Why:** [Your reason]
**Rule for agent:** Always call requireAuth() from lib/auth.ts. Never trust client-supplied user IDs.

### State Management
**Decision:** [e.g., URL params via nuqs for filters, useState for UI-only]
**Why:** [Your reason]
**Rule for agent:** [Exact instruction]

### Error Handling
**Decision:** [e.g., error.tsx boundaries, handleApiError() in all routes]
**Why:** [Your reason]
**Rule for agent:** [Exact instruction]

---

## File & Naming Conventions

**File naming:** kebab-case (`drill-list.tsx`, not `DrillList.tsx`)
**Component exports:** PascalCase (`export function DrillList`)
**Server actions:** prefix with `action` (`actionCreateDrill`)
**Database helpers:** prefix with `db` (`dbGetDrills`)
**API routes:** `/api/v1/[resource]/[id?]`

**Folder structure:**
```
app/
  (auth)/           # Clerk sign-in, sign-up pages
  (dashboard)/      # All protected pages
  api/v1/           # REST API route handlers
lib/
  db/               # Prisma query functions
  actions/          # Server actions ('use server')
  auth.ts           # requireAuth(), error classes
  api.ts            # success(), apiError(), handleApiError()
  validations.ts    # Zod schemas
components/
  layout/           # Sidebar, BottomNav, PageHeader
  ui/               # shadcn/ui components
  [feature]/        # Feature-specific components
specs/              # Feature specs (one per feature)
tests/              # Vitest test suites
```

---

## MVP Scope — v1

> Complete this section. Be explicit — "NOT in v1" is one of the most powerful lines in your constitution.

### ✅ In Scope (v1)
- [ ] [Feature 1]
- [ ] [Feature 2]
- [ ] [Feature 3]

### ❌ NOT in v1
[List everything you're explicitly deferring]

---

## Acceptance Standards

Every feature must meet these before it's considered done:

- [ ] Zero TypeScript errors (`tsc --noEmit`)
- [ ] No `any` types
- [ ] No `console.log` in committed code
- [ ] All API routes return `{ data }` / `{ error, code }` shapes
- [ ] Loading states for all async operations
- [ ] Empty states for all lists
- [ ] Mobile-responsive (test at 375px)
- [ ] `[AUTO]` Vitest tests written and passing

---

## Change Log

| Version | Date | Change | Reason |
|---------|------|--------|--------|
| 1.0 | [DATE] | Initial constitution | Project start |
