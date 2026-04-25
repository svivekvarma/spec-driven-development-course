# Module 02 — The Project Constitution 📜

> "Every decision you don't write down will be made for you — inconsistently."

---

## What Is a Project Constitution?

A project constitution is a single Markdown file — `CONSTITUTION.md` — that lives at the root of your project. The agent reads it before doing anything.

It answers three fundamental questions:
1. **What** are we building and why?
2. **How** are we building it (tech, conventions, patterns)?
3. **What's off-limits?** (non-negotiables, anti-patterns for this project)

Unlike a README (which is for humans reading later), a constitution is for the agent executing *now*.

---

## Constitution Sections

### 1. Mission
One paragraph. What problem does this solve? Who uses it? What does success look like?

### 2. Tech Stack
Every library, framework, and tool with the version. No ambiguity.

### 3. Design System
Colors, typography, layout, component library, interaction patterns. These are project-wide visual decisions — set once, followed everywhere. Module 03 covers this in depth; add this section to your constitution as you work through that module.

### 4. Architecture Decisions
Key choices made and *why*. The *why* helps the agent handle edge cases you didn't anticipate.

> Why does the *why* matter? Rules break at edge cases. If the agent only knows "use server components," it will eventually face a situation where a client component seems reasonable — and silently switch. If it knows *why* (auth tokens must stay server-side), it can apply that reasoning to any new situation. You saw this in Module 01's Anti-Pattern 5.

### 4. Domain Vocabulary
The exact terms this project uses. Critical for apps with a specific domain (sports, finance, healthcare). "Drill" not "task." "Season" not "project." "Roster" not "team members." One source of truth for naming.

### 5. Conventions
Naming, file structure, component patterns, CSS approach. Copy-paste examples are better than prose.

### 6. Scope Boundaries
What is explicitly OUT of scope for this version? This stops the agent from gold-plating.

### 7. Acceptance Standards
What does "done" mean project-wide? Tests required? Accessibility? Mobile-first?

---

## Scenario: PlayBook Constitution v1 🏈

You're starting PlayBook. Before writing any code, you write:

> **Framework note:** This example uses Next.js 14 (React). If your stack is different — Django, Rails, Laravel, FastAPI — the structure of the constitution is identical. Replace the framework-specific terms with your stack's equivalent patterns. The *why* for each decision is what matters.

---

```markdown
# PlayBook — Project Constitution v1

## Mission
PlayBook is a team management tool for rec league sports coaches.
Coaches manage their roster, schedule practice drills, and coordinate game-day logistics.
MVP goal: a working app that lets a rec league coach ditch the group chat 
and the spreadsheet by end of season.

Target users: rec league coaches (2–3 teams each), assistant coaches, players
Success metric: a coach can run a full practice week using only PlayBook

## Tech Stack
- Runtime: Node.js 20
- Framework: Next.js 14 (App Router)
- Database: PostgreSQL 15 via Supabase
- ORM: Prisma 5
- Auth: Clerk (free tier)
- Styling: Tailwind CSS 3 + shadcn/ui
- Deployment: Vercel
- Language: TypeScript (strict mode)
- Testing: Vitest + supertest (API integration tests)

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
- Destructive actions: inline confirm (not a Dialog)
- Success feedback: Toast (bottom-right, 4s auto-dismiss)
- Loading states: Skeleton on first load, spinner on submit

## Architecture Decisions

**Data fetching (website):** Server components for all page data. 
No client-side fetch for initial renders.
*Why:* Auth tokens stay server-side with Clerk. Fewer loading states. 
Simpler mental model.

**API layer:** REST API under /api/v1/ using Next.js Route Handlers.
The website uses Prisma directly (server components). The API is for
external consumers (future mobile app, third-party integrations).
*Why:* Clean separation of concerns. Website doesn't go through its own API —
that adds a network hop with no benefit.

**API auth:** Clerk JWT verified on every /api/v1/ route via auth() helper.
*Why:* Stateless — works for the website, a mobile app, or any future client.

**Form submissions (website):** Server Actions only. No REST calls from the browser.
*Why:* Keeps mutation logic server-side. No CSRF tokens needed. Simpler auth.

**State management:** URL params via nuqs for filters. useState for UI-only state.
No global state library.
*Why:* Complexity budget — this is an MVP. URL state is shareable and bookmarkable.

**Error handling:** error.tsx boundaries on all routes. Never swallow errors silently.
*Why:* We need to catch issues fast in MVP.

## Domain Vocabulary (use these terms exactly — no synonyms)
- Team:    a sports team in a rec league
- Season:  a period of games (e.g., "Fall 2024", "Spring League")
- Drill:   a practice exercise assigned within a season
- Roster:  the list of players on a team
- Coach:   user with Head Coach or Assistant Coach role
- Player:  standard roster member
- Game:    a scheduled match (NOT "event," NOT "match")

Status values: planned | active | done  (lowercase, always these three)
Drill types:   conditioning | technique | scrimmage | film-study | strategy

## File & Naming Conventions
- File names:       kebab-case  (drill-list.tsx, not DrillList.tsx)
- Component exports: PascalCase  (export function DrillList)
- Server actions:   prefix with action  (actionCreateDrill)
- Database helpers: prefix with db      (dbGetDrills)
- API routes:       /api/v1/[resource]/[id?]

Folder structure:
  app/
    (auth)/           # Clerk sign-in, sign-up pages
    (dashboard)/      # All protected pages
      dashboard/      # Coach home
      teams/          # Team list + detail
      seasons/        # Season management
      drills/         # Drill management
  api/
    v1/               # All REST API routes
  lib/
    db.ts             # Prisma client singleton
    auth.ts           # Clerk helpers + requireAuth()
    api.ts            # API response helpers: success() / error()
  components/         # Shared UI components

## MVP Scope — v1 (DO NOT ADD BEYOND THIS)
✅ In scope:
  - User auth (Clerk)
  - Create and manage teams
  - Create seasons within a team
  - Invite players to a team (roster management)
  - Create/edit/delete drills within a season
  - Assign drills to roster players
  - Drill status: planned | active | done
  - Filter drills by status and player
  - REST API: /api/v1/teams, /api/v1/seasons, /api/v1/drills, /api/v1/roster
  - Deploy to Vercel

❌ NOT in v1:
  Game scheduling, stats tracking, push notifications, comments on drills,
  file/video attachments, sub-drills, team chat, mobile app, public team pages,
  drill templates library, attendance tracking

## Acceptance Standards (every feature must meet these)
- TypeScript: zero `any` types
- All interactive elements have ARIA labels
- All server actions handle error cases
- All API routes return consistent { data } / { error, code } shapes
- Loading states shown for async operations
- Empty states defined for all lists
- No console.log in committed code
- API routes covered by integration tests (Vitest)
```

---

## Why Each Section Matters

**Mission** stops scope creep. When the agent wants to add a "nice" feature, you ask: does this serve the mission?

**Domain Vocabulary** is the most underrated section. Without it, the agent calls your drills "tasks" in one file and "activities" in another. Six months later, your codebase is a synonym jungle.

**Architecture decisions with WHY** handles edge cases you didn't anticipate. "Use server components" breaks down when the agent encounters a legit client-side need. "Use server components because auth tokens must stay server-side" gives it the reasoning to handle any situation.

**Scope boundaries** are non-negotiable. An agent trying to be helpful will add game scheduling if you don't explicitly say it's out of scope. "NOT in v1" is one of the most powerful lines in your constitution.

---

## Constitution vs. Feature Spec: What Goes Where?

| Belongs in Constitution | Belongs in Feature Spec |
|------------------------|-------------------------|
| Tech stack choices | Specific UI layout for a screen |
| Domain vocabulary | Data model for this feature |
| Design system (colors, fonts, components) | Which components this screen uses |
| Naming conventions | Validation rules for this form |
| Auth strategy | Edge cases for this flow |
| Error handling approach | Acceptance criteria for this task |
| What's out of scope | API contract for this endpoint |

---

## Evolving the Constitution

The constitution is a living document, but changes require intention:

- **After each feature:** Did any assumption change? Update before the next feature.
- **When you hit a surprise:** Was there a spec gap? Add a rule.
- **Version it:** Add a changelog at the bottom. Never delete old decisions — mark them superseded.

```markdown
## Changelog
| Version | Date | Change | Reason |
|---------|------|--------|--------|
| 1.0 | 2024-09-01 | Initial constitution | Project start |
| 1.1 | 2024-09-08 | Added drill types enum | Surfaced during drill spec |
```

---

## Exercises

### Exercise 2.1 — Write a Constitution From Scratch

You're building one of the following (pick one):

**Option A:** A fantasy football league manager — commissioners manage leagues, owners manage rosters, track weekly scores.

**Option B:** A marathon training tracker — athletes log runs, coaches assign workouts, track progress toward race day.

**Option C:** A youth soccer league scheduler — refs, coaches, and parents coordinate game times and locations.

Write a full constitution using `../templates/constitution.md`. Be specific. No hand-waving ("we'll figure out auth later" is not allowed).

Spend 30–45 minutes on this exercise. The goal is to make a decision for every field, even if imperfect.

---

### Exercise 2.2 — Constitution Review

Here's a weak constitution. Find the problems:

```markdown
# My Sports App Constitution

Tech: React, Node, some database TBD
Auth: we'll add it later
Styling: CSS or maybe Tailwind
Domain: teams, games, players (maybe coaches too?)
Scope: full-featured sports manager
```

List every problem. Then rewrite it properly for a **rec league basketball manager** (teams, games, players, standings).

---

### Exercise 2.3 — The Gotcha Test

> **Before starting:** This exercise requires an AI coding agent. Set one up using the tools listed in [Module 01's resources](../01-foundations/README.md#-resources--setup) if you haven't already.

You've written your constitution from Exercise 2.1. Now ask your agent:

> "Read the constitution and tell me: if I ask you to add real-time score updates during games, what would you say and why?"

A good constitution makes the agent self-limiting. It should say something like: "Real-time updates aren't in v1 scope per the constitution. Should I add it to a v2 backlog instead?"

If the agent just starts building it, your constitution has a gap. Find and fix it.

---

### Exercise 2.4 — Decisions With Why

Rewrite this constitution excerpt to include *why* for every decision:

```markdown
## Tech Stack
- Framework: Remix
- Database: SQLite
- Auth: session cookies
- CSS: vanilla CSS modules
```

For each choice, add a *Why:* line that would help an agent reason about edge cases — especially the ones you haven't thought of yet.

---

## The Constitution Prompt

When starting a session, open with:

```
Read CONSTITUTION.md before doing anything.
Every decision you make must be consistent with it.
If I ask you to do something that contradicts the constitution,
tell me before proceeding.
```

This one prompt prevents 80% of vibe-coding surprises.

---

## Key Takeaways

- The constitution is the agent's permanent memory — it replaces chat history
- Domain vocabulary is as important as tech stack choices
- Architecture decisions need *why*, not just *what*
- Scope boundaries are as important as what's included
- A constitution that takes 30 minutes to write saves hours of rework

---

## 📚 Resources & Setup

### Tools for Writing Constitutions
| Tool | Use | Link |
|------|-----|------|
| [Obsidian](https://obsidian.md/) | Local Markdown editor with linking | [Download](https://obsidian.md/download) |
| [ADR Tools](https://github.com/npryce/adr-tools) | CLI for Architecture Decision Records | [GitHub](https://github.com/npryce/adr-tools) |
| [CLAUDE.md in Claude Code](https://docs.anthropic.com/en/docs/claude-code/memory) | Auto-load your constitution every session | [Docs](https://docs.anthropic.com/en/docs/claude-code/memory) |

### Reference Reading
- [Architecture Decision Records (ADRs)](https://adr.github.io/) — The formal version of constitution decisions
- [Shape Up: Appetites](https://basecamp.com/shapeup/1.1-chapter-02) — Basecamp's version of scope-bounding
- [Michael Nygard on ADRs](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) — The original ADR post

---

## Navigation

**← [Module 01: Foundations](../01-foundations/README.md)**  
**Next → [Module 03: Design System](../03-design-system/README.md)**
