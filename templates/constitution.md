# [Project Name] — Project Constitution

> Version: 1.0 | Last updated: [DATE] | Status: Active

---

## Mission

[One paragraph. What problem does this solve? Who uses it? 
What does success look like? Keep it to 3–5 sentences.
Be specific — "better task management" is not a mission.]

**Target users:** [Who specifically]
**Core value proposition:** [What unique problem it solves]
**Success metric for MVP:** [One measurable outcome]

---

## Tech Stack

> These choices are final for this version. Do not substitute libraries 
> without updating this document first.

| Layer | Technology | Version | Notes |
|-------|-----------|---------|-------|
| Language | | | |
| Framework | | | |
| Database | | | |
| ORM/Query | | | |
| Auth | | | |
| Styling | | | |
| Hosting | | | |
| CI/CD | | | |

**Package manager:** [npm / pnpm / yarn / bun]
**Node version:** [e.g., 20.x]
**Language version:** [e.g., TypeScript 5.3, Python 3.12]

---

## Design System

> Establish visual identity before writing any UI code.
> These decisions prevent style drift across features and
> stop the agent from picking arbitrary colors and layouts.

**Color palette:**

| Token | Value | Used For |
|-------|-------|---------|
| primary | [hex] | Primary actions, nav background, active states |
| primary-foreground | [hex] | Text/icons on primary background |
| accent | [hex] | Highlights, badges, CTAs |
| destructive | [hex] | Delete actions, error states |
| background | [hex] | Page background |
| muted | [hex] | Secondary text, disabled states, borders |

**Typography:**

| Role | Font | Weight | Notes |
|------|------|--------|-------|
| Heading | [e.g., Inter] | 600–700 | H1–H3 |
| Body | [e.g., Inter] | 400 | Paragraphs, labels |
| Mono | [e.g., JetBrains Mono] | 400 | Code, IDs |

**Layout:**
- **Nav pattern:** [sidebar / top nav / both — and which is primary]
- **Mobile nav:** [bottom tabs / hamburger / hidden]
- **Max content width:** [e.g., 1200px]
- **Responsive strategy:** [mobile-first / desktop-first]
- **Primary device:** [desktop / mobile — affects spacing and tap target sizes]

**Component library:** [e.g., shadcn/ui (new-york), Radix, MUI, custom]
**Icon set:** [e.g., lucide-react, heroicons]

**Custom Tailwind tokens (if any):**
```js
// tailwind.config.ts — extend.colors
primary: { DEFAULT: '[hex]', foreground: '[hex]' },
accent:  { DEFAULT: '[hex]', foreground: '[hex]' },
```

---

## Architecture Decisions

> For each decision: state what was chosen, and *why*. 
> The "why" helps the agent reason about edge cases you didn't anticipate.

### Data Fetching Strategy
**Decision:** [e.g., Server components only / REST API / GraphQL]
**Why:** [Reason — performance? simplicity? security?]
**Rule for agent:** [Exact instruction, e.g., "Never use client-side fetch for initial page data"]

### State Management
**Decision:** [e.g., URL state via nuqs, no global store]
**Why:** [Reason]
**Rule for agent:** [Exact instruction]

### Authentication
**Decision:** [e.g., Clerk, NextAuth, custom JWT]
**Why:** [Reason]
**Rule for agent:** [Exact instruction]

### Error Handling
**Decision:** [e.g., error.tsx boundaries, no silent catches]
**Why:** [Reason]
**Rule for agent:** [Exact instruction]

### Database Access
**Decision:** [e.g., all queries through ORM, no raw SQL]
**Why:** [Reason]
**Rule for agent:** [Exact instruction]

### [Add more decisions as needed]

---

## File & Naming Conventions

**File naming:** [e.g., kebab-case: `task-list.tsx`]
**Component naming:** [e.g., PascalCase exports: `export function TaskList`]
**Server actions:** [e.g., prefix with `action`: `actionCreateTask`]
**Database functions:** [e.g., prefix with `db`: `dbGetTasks`]
**API routes:** [e.g., prefix with `api`: `/api/tasks`]
**Types/interfaces:** [e.g., PascalCase, interfaces over types: `interface Task`]

**Folder structure:**
```
src/
  app/          # Routes (Next.js App Router)
  components/   # Shared UI components
  lib/          # Utilities and helpers
    db/         # Database access functions
    actions/    # Server actions
  types/        # TypeScript types
  styles/       # Global styles
```

---

## Code Standards

**TypeScript:** [e.g., strict mode, zero `any` types]
**Max file length:** [e.g., 200 lines — split if longer]
**Max function length:** [e.g., 50 lines]
**Comments:** [e.g., explain why, not what; no commented-out code]
**Tests:** [e.g., required for all business logic, optional for UI]
**Console.log:** [e.g., not allowed in committed code]

---

## MVP Scope

> The agent must treat these as hard limits. Do not build beyond v1 scope.

### In Scope (v1)
- [ ] [Feature 1]
- [ ] [Feature 2]
- [ ] [Feature 3]
- [ ] [Feature 4]
- [ ] [Feature 5]

### Explicitly NOT in v1
[Feature A], [Feature B], [Feature C], [Feature D]

*When the agent wants to add something helpful that's out of scope:*
*"Add this to the v2 backlog in BACKLOG.md but do not implement it."*

---

## Acceptance Standards (Project-Wide)

Every feature must meet these standards before it's considered done:

- [ ] Zero TypeScript errors (`tsc --noEmit` passes)
- [ ] All interactive elements have ARIA labels
- [ ] All server actions handle error cases
- [ ] Loading states shown for async operations
- [ ] Empty states defined for all lists
- [ ] No `any` types
- [ ] No console.log
- [ ] Mobile-responsive (or explicitly not for this project)
- [ ] [Add project-specific standards]

---

## Change Log

| Version | Date | Change | Reason |
|---------|------|--------|--------|
| 1.0 | [DATE] | Initial constitution | Project start |

---

## Agent Instructions

When starting any session, the agent should:

1. Read this file completely
2. Confirm understanding with: "I've read the constitution. 
   The stack is [X], the scope is [Y], and today we're working on [Z]."
3. Refuse to start implementation without an approved plan
4. Flag any request that contradicts this constitution before acting

If a user request contradicts the constitution:
> "This request conflicts with [section] of the constitution — [specific rule]. 
> Should I update the constitution, or adjust the request?"
