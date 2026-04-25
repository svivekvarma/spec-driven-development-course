# 🏆 Module 08 — Capstone: Build PlayBook Full-Stack

> Apply everything you've learned. Specs, agents, and your own judgment — with feature-by-feature guidance below.

---

## What You're Building

**PlayBook** — a full-stack sports team manager for rec leagues.

Unlike Module 00's mini exercise, this is a real production-grade application:

- **A website** — Next.js App Router, server components, a proper coaching UI
- **A REST API** — `/api/v1/` route handlers, consumable by any client (future mobile app, integrations)
- **Auth** — Clerk, real user sessions, role-based access (Head Coach / Player)
- **A database** — Postgres via Supabase, Prisma ORM
- **Deployment** — Vercel, publicly accessible URL

The twist: you build it entirely spec-first. Constitution before code. Feature spec before every feature. PTIV cycle for every implementation. By the end, the `specs/` folder in your repo is as valuable as the code itself.

---

## Why Both an API and a Website?

A website alone hides architectural decisions. Adding a real `/api/v1/` layer forces you to:

- Spec the **API contract** (endpoint, method, request/response shape, auth, errors) separately from UI behavior
- Think about **who else might consume this** — a future iOS app, a Zapier integration, a Discord bot for the team chat
- Build clean separation between data layer and presentation layer

In practice: the website uses Prisma directly (server components). The API is for external consumers. Both are specced. Neither calls the other.

---

## The Stack

```
Frontend:   Next.js 14 App Router (TypeScript)
API:        Next.js Route Handlers at /api/v1/*
Database:   PostgreSQL (Supabase free tier)
ORM:        Prisma 5
Auth:       Clerk (JWTs verified on API routes)
Styling:    Tailwind CSS + shadcn/ui
Testing:    Vitest + supertest (API integration tests)
Deployment: Vercel
```

All services have generous free tiers. This deploys in a single `git push`.

---

## MVP Feature Set 🏈

| Feature | Website | API |
|---------|---------|-----|
| Auth (sign up / sign in / roles) | ✅ | JWT middleware |
| Create & manage teams | ✅ | `GET/POST /api/v1/teams` |
| Create seasons within a team | ✅ | `GET/POST /api/v1/seasons` |
| Roster management (invite players) | ✅ | `GET/POST /api/v1/teams/:id/roster` |
| Create, edit, delete drills | ✅ | `GET/POST/PATCH/DELETE /api/v1/drills` |
| Assign drills to players | ✅ | `PATCH /api/v1/drills/:id` |
| Filter drills by status & player | ✅ | Query params on `GET /api/v1/drills` |
| Deploy to Vercel | ✅ | — |

**Not in MVP:** game scheduling, stats tracking, push notifications, drill comments, video attachments, real-time updates, mobile app, public team pages.

---

## 🗓️ Build Order

Follow this sequence. Each step depends on the previous.

| Step | What | Key Spec |
|------|------|----------|
| 1 | Environment setup | — |
| 2 | Project constitution | `CONSTITUTION.md` |
| 3 | Design system | `CONSTITUTION.md` (Design System section) |
| 4 | Scaffolding (DB, auth, API helpers) | `specs/00-scaffolding.md` |
| 5 | Auth (sign up, sign in, roles) | `specs/01-auth.md` |
| 6 | Teams API + UI | `specs/02-teams.md` |
| 7 | Seasons API + UI | `specs/03-seasons.md` |
| 8 | Roster (invite players) | `specs/04-roster.md` |
| 9 | Drills API + UI | `specs/05-drills.md` |
| 10 | Drill filters | `specs/06-drill-filters.md` |
| 11 | Deploy | `specs/07-deploy.md` |

---

## Step 1 — Environment Setup

> 💰 **All tools used here are free or free-tier eligible.** See [TOOLS-AND-COSTS.md](../TOOLS-AND-COSTS.md) for a full breakdown before signing up for anything.
> 
> **⚠️ Supabase gotcha:** Free projects pause after 7 days of inactivity. If your DB seems unresponsive after a break, wait 30 seconds — it's waking up. Data is safe.

```bash
npx create-next-app@latest playbook --typescript --tailwind --app --no-src-dir
cd playbook
npx shadcn@latest init
npm install prisma @prisma/client
npm install @clerk/nextjs
npm install -D vitest @vitest/coverage-v8 supertest @types/supertest
npx prisma init
```

Create `.env.local` — fill these in as you set up each service:

```bash
# Supabase
DATABASE_URL=""
DIRECT_URL=""

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=""
CLERK_SECRET_KEY=""
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

Service setup:
- **Supabase:** [supabase.com](https://supabase.com) → new project → Settings → Database → copy both connection strings
- **Clerk:** [clerk.com](https://clerk.com) → create application → copy API keys

---

## Step 2 — Write the Project Constitution

**This is the most important step. No code until this is done.**

Use `../templates/constitution.md` and save as `CONSTITUTION.md` at the project root. Spend 30–45 minutes. Every decision you skip here becomes an inconsistency later.

Key decisions to nail down:

**Domain vocabulary** (copy into your constitution):
```
Team:   a sports team in a rec league
Season: a period of games/practices (e.g., "Fall 2024")
Drill:  a practice exercise — NOT "task", NOT "activity"
Roster: the list of players on a team
Coach:  user with HEAD_COACH or ASSISTANT_COACH role
Player: standard roster member
Status: planned | active | done (lowercase, always these three)
```

**API design decisions:**
- Base path: `/api/v1/`
- Auth: Clerk JWT via `auth()` on every route
- Error shape: `{ error: string, code: string }` — pick it now, use it everywhere
- Pagination: cursor-based vs. offset — decide now, not on feature 6

**Architecture split:**
- Website → Prisma directly (server components). Fast, no network hop.
- API → for external consumers. Same data, different entry point.
- Never have the website call its own API. Document this in the constitution.

**Starter constitution prompt:**
```
I'm building PlayBook — a sports team manager for rec leagues.
The app has a Next.js website and a REST API under /api/v1/.

Read CONSTITUTION.md template and help me fill it in completely.
Ask me 8–10 questions about tech choices, domain vocabulary,
API design decisions, conventions, and MVP scope.
Don't write the constitution yet — just ask.
```

After the interview, fill the template. Then validate:
```
Review my CONSTITUTION.md for gaps.
Are there decisions I'll need for the next 8 features that aren't here?
Flag anything that will cause inconsistency down the line.
```

---

## Step 3 — Design System

**Design before you scaffold. The agent picks colors; you should.**

Add a `## Design System` section to your `CONSTITUTION.md` now — before any code exists. Reference [Module 03: Design System](../03-design-system/README.md) for the full framework. For PlayBook specifically, here are the decisions to lock in:

**Color palette:**
```
primary (sidebar/nav):   slate-900
accent (CTAs/badges):    amber-500
status-planned:          slate-100 / slate-700 (bg / text)
status-active:           amber-100 / amber-700
status-done:             emerald-100 / emerald-700
destructive:             red-600
```

**Typography:** Inter (next/font/google). No other fonts.

**Layout:**
- Desktop: fixed dark sidebar (240px) + scrollable main area
- Mobile: bottom tab nav, minimum 44px tap targets
- Max content width: 1200px (`max-w-screen-xl mx-auto px-4`)

**Components:** shadcn/ui new-york variant. Icons: lucide-react only.

**Interaction patterns** (reference these by name in every feature spec):
- Create/edit: `Sheet` (slide-over), not `Dialog`
- Destructive: inline confirm, not `Dialog`
- Success: `Toast` (bottom-right, 4s auto-dismiss)
- Loading: `Skeleton` on first load, spinner + disabled on submit

**Design system prompt:**
```
I'm building PlayBook — a sports team manager for rec league coaches.
Coaches often use this on a phone on the sideline. 
I want a dark sidebar layout, athletic feel, amber accent color.
Stack: Next.js 14, Tailwind CSS, shadcn/ui (new-york variant).

Help me finalize the Design System section of my CONSTITUTION.md.
Ask me 5 questions, then write the section.
```

---

## Step 4 — Scaffolding Spec

Before any features, spec the skeleton. Create `specs/00-scaffolding.md`:

```markdown
# Spec: Project Scaffolding

## Summary
Establish folder structure, initial Prisma schema, Clerk auth middleware,
and API response utilities before feature development begins.

## Folder Structure
app/
  (auth)/             → Clerk sign-in, sign-up pages
  (dashboard)/        → All protected routes
    dashboard/        → Coach home
    teams/            → Team list + detail
    seasons/          → Season management
    drills/           → Drill management
api/
  v1/                 → All REST route handlers
    teams/
    seasons/
    drills/
    roster/
lib/
  db.ts               → Prisma client singleton
  auth.ts             → requireAuth() helper
  api.ts              → success() / error() response helpers
components/           → Shared UI components
tests/                → Vitest integration tests
prototypes/           → Static HTML design previews (generated, not committed)

## API Response Shape (enforce in every route)
Success: { data: T }
Error:   { error: string, code: string }
Codes:   UNAUTHORIZED | FORBIDDEN | NOT_FOUND | VALIDATION_ERROR | INTERNAL_ERROR

## Initial Prisma Schema
Tables to define: User, Team, TeamMember, Season, Drill
(You write the full schema — this is part of the scaffolding spec)

## Acceptance Criteria
- [AUTO] GET /api/v1/health → 200 { data: { status: 'ok' } }
- [AUTO] GET /api/v1/health with no auth → still 200 (health is public)
- [AUTO] GET /api/v1/teams with no auth → 401
- [MANUAL] npx prisma db push succeeds against Supabase
- [MANUAL] /dashboard redirects to /sign-in when unauthenticated
- [MANUAL] tsc --noEmit passes
```

Run a full PTIV cycle on this spec before touching any feature.

---

## Feature Specs — The Pattern

Every feature spec needs these two sections working together:

### API Contract (required)
```markdown
## API Contract

### POST /api/v1/drills
Auth:     Required — user must be HEAD_COACH or ASSISTANT_COACH on the team
Body:
  {
    title:      string     // required, 3–80 chars
    type:       DrillType  // required
    durationMin?: number   // optional, 1–180
    assigneeId?: string    // optional, must be on team roster
    seasonId:   string     // required
  }
Response 201: { data: Drill }
Response 400: { error: "Validation failed", code: "VALIDATION_ERROR",
                fields: { title?: string, type?: string } }
Response 401: { error: "Unauthorized", code: "UNAUTHORIZED" }
Response 403: { error: "Forbidden", code: "FORBIDDEN" }
```

### UI Behavior (required)
```markdown
## UI Behavior
- Route: /seasons/[seasonId]/drills
- Data: fetched via Prisma in server component (NOT via the API)
- Create drill: slide-over panel, "Add Drill" button top-right
- Submit: Server Action → optimistically updates drill list
- Empty state: "No drills yet. Time to draw up some plays! 🏈"
```

The API and the UI are separate concerns — spec them separately.

---

## Feature-by-Feature Guidance

### Teams (specs/02-teams.md)

Key spec decisions:
- What does the team card show on the list? (name, sport type, member count, season count)
- Can you delete a team? What happens to its seasons and drills?
- API: does `GET /api/v1/teams` include nested seasons? (no — separate endpoint. Say so.)
- What sport types are supported? (football, basketball, soccer, baseball, other — define the enum)

---

### Seasons (specs/03-seasons.md)

Key spec decisions:
- Can a team have multiple active seasons simultaneously? (probably yes — spring + fall)
- What's the season status lifecycle? (upcoming → active → completed → archived)
- Does archiving a season hide its drills?
- API: `GET /api/v1/seasons?teamId=xxx` — always scoped to a team

---

### Roster / Invitations (specs/04-roster.md)

This is the hardest feature to spec. Spend extra time here.

Hard questions to answer upfront:
- How does invitation work — shareable link? email? username search?
- What if the invitee doesn't have a PlayBook account yet?
- What roles exist? (HEAD_COACH, ASSISTANT_COACH, PLAYER — define permissions for each)
- Can players leave a team? Can coaches be demoted?
- What happens to a player's drill assignments when they leave?

The invitations flow has the most edge cases of any feature. If you skip the spec, you'll rewrite it three times.

---

### Drills (specs/05-drills.md)

Key spec decisions:
- `GET /api/v1/drills` — scoped to a season? (`?seasonId=xxx`) Always include this.
- PATCH vs PUT — use PATCH (partial updates only)
- Soft delete or hard delete? (soft delete recommended — coaches regret deleting drills)
- Does the API return the full assignee object or just `assigneeId`? (return `{ id, name, jerseyNumber }` — decide now)
- Optimistic status update on the website — yes or no? Spec it before implementing.

---

### Drill Filters (specs/06-drill-filters.md)

Key spec decisions:
- Filter state: URL params (shareable, bookmarkable — use these)
- What's filterable: status, assigned player, drill type — which of these?
- URL shape: `/seasons/[id]/drills?status=active&assigneeId=xxx`
- Multiple status filters: `?status=planned&status=active`? Yes or no — decide now.
- Empty filtered state: different message from empty season state? (yes — different context)

---

### Deploy (specs/07-deploy.md)

```markdown
# Spec: Deployment

## Target
Vercel (free tier) connected to GitHub for auto-deploy on push to main.

## Required Environment Variables (set in Vercel dashboard)
- DATABASE_URL (Supabase pooled connection string)
- DIRECT_URL (Supabase direct connection — for migrations)
- NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
- CLERK_SECRET_KEY

## Build Command (in Vercel settings)
npx prisma migrate deploy && next build

## Pre-Deploy Checklist
- [AUTO] tsc --noEmit passes
- [AUTO] npx vitest run — all tests pass
- [MANUAL] No console.log in committed code
- [MANUAL] All env vars set in Vercel dashboard
- [MANUAL] Smoke test: sign up, create team, create season, add drill

## Acceptance Criteria
- [MANUAL] App loads at production Vercel URL
- [MANUAL] Sign up and sign in work in production
- [MANUAL] Can create a team and a season
- [MANUAL] Can add and assign a drill
- [AUTO]   GET /api/v1/health returns 200 in production
- [MANUAL] No 500 errors in Vercel function logs after smoke test
```

---

## ✅ Capstone Completion Checklist

### Process (the SDD part — this is the point)
- [ ] Wrote `CONSTITUTION.md` with domain vocabulary before any code
- [ ] `CONSTITUTION.md` includes a Design System section (colors, typography, layout, components)
- [ ] Every feature has a spec in `specs/` before implementation started
- [ ] Every spec has an API Contract section, a UI Behavior section, and a Visual Design subsection
- [ ] PTIV cycle ran for every feature (plan → tests → implement → validate)
- [ ] `[AUTO]` tests written and confirmed failing before implementation
- [ ] `FEATURE_LOG.md` maintained throughout
- [ ] Specs updated when implementation surfaced ambiguities

### Product (the app)
- [ ] Auth: sign up, sign in, sign out
- [ ] Teams: create, list, view
- [ ] Seasons: create, list within a team
- [ ] Roster: invite players, list members
- [ ] Drills: create, edit, delete, assign to player
- [ ] Drill filters: by status and player via URL params
- [ ] Deployed to Vercel with a public URL

### API Health
- [ ] `GET /api/v1/health` → 200
- [ ] All data routes return consistent `{ data }` shape
- [ ] All routes return 401 without valid Clerk JWT
- [ ] Error responses use consistent `{ error, code }` shape
- [ ] Tested via Bruno or curl end-to-end

### Code Quality
- [ ] Zero TypeScript errors
- [ ] No `any` types
- [ ] No `console.log` in committed code
- [ ] All `[AUTO]` Vitest tests passing
- [ ] Protected pages redirect unauthenticated users

---

## After the Capstone 🏆

You now have:

- A **deployed full-stack application** built entirely spec-first
- A **`specs/` folder** that documents every decision you made and why — as valuable as the code
- A **test suite** derived directly from your specs
- A **FEATURE_LOG.md** showing your development history

**What to do with it:**
- Add the repo to your portfolio — the `specs/` folder shows engineering discipline, not just coding ability
- Show a potential employer the constitution and feature specs alongside the running app
- Use `CONSTITUTION.md` as the starting point for your next real project
- Publish your skills library in `skills/` so teammates can use them

---

## 📚 Resources

| Tool | Docs |
|------|------|
| Next.js 14 App Router | [nextjs.org/docs](https://nextjs.org/docs) |
| Next.js Route Handlers | [Route Handlers](https://nextjs.org/docs/app/building-your-application/routing/route-handlers) |
| Prisma with Next.js | [prisma.io/nextjs](https://www.prisma.io/nextjs) |
| Supabase setup | [supabase.com/docs](https://supabase.com/docs/guides/getting-started) |
| Clerk + Next.js | [clerk.com/docs/quickstarts/nextjs](https://clerk.com/docs/quickstarts/nextjs) |
| shadcn/ui | [ui.shadcn.com/docs](https://ui.shadcn.com/docs) |
| Vitest | [vitest.dev](https://vitest.dev/) |
| supertest | [github.com/ladjs/supertest](https://github.com/ladjs/supertest) |
| Bruno (API testing) | [usebruno.com](https://www.usebruno.com/) |
| Vercel deploy | [vercel.com/docs](https://vercel.com/docs/deployments/overview) |

---

**← [Module 07: Agent Skills](../07-agent-skills/README.md)**  
**↑ [Back to Course Home](../README.md)**
