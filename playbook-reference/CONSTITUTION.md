# PlayBook Constitution

## Mission

PlayBook is a free, open-source team management application for recreational league coaches. It exists to help coaches organize drills, manage rosters, and track seasons — without the bloat and price tag of professional sports software. The codebase is also the "answer key" for the Spec-Driven Development course: a fully realized reference implementation that students can study, compare their own work against, and learn from.

---

## Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| Framework | Next.js 14 (App Router) | File-based routing, RSC for server data fetching, built-in API routes |
| Language | TypeScript (strict mode) | `noUncheckedIndexedAccess` catches real bugs at array boundaries |
| Database | PostgreSQL via Supabase | Managed Postgres, connection pooling via `DATABASE_URL` + `DIRECT_URL` |
| ORM | Prisma 5 | Type-safe queries, migration tooling, great DX |
| Auth | Clerk v5 | Drop-in auth with SSO, webhooks, and team features. No rolling your own sessions. |
| Styling | Tailwind CSS + shadcn/ui (new-york) | Utility-first, copy-paste components, no CSS-in-JS runtime |
| URL State | nuqs 1.x | Type-safe URL search params, works with RSC |
| Validation | Zod 3 | Schema-first validation with full TypeScript inference |
| Testing | Vitest + supertest | Fast, Jest-compatible, runs in Node environment |

---

## Design System

### Color Palette

| Token | Hex | Usage |
|---|---|---|
| `primary` | `#0f172a` (slate-900) | Navigation background, headings, primary buttons |
| `primary-foreground` | `#f8fafc` (slate-50) | Text on dark backgrounds |
| `accent` | `#f59e0b` (amber-500) | Call-to-action buttons, logo, active nav items |
| `accent-foreground` | `#1c1917` (stone-900) | Text on amber backgrounds |
| `muted` | `#f1f5f9` (slate-100) | Skeleton loaders, subtle backgrounds |
| `destructive` | `#ef4444` (red-500) | Delete buttons, error states |

### Status Badge Colors

| Status | Background | Text |
|---|---|---|
| PLANNED | `bg-slate-100` | `text-slate-700` |
| ACTIVE | `bg-amber-100` | `text-amber-700` |
| DONE | `bg-green-100` | `text-green-700` |
| UPCOMING (season) | `bg-blue-100` | `text-blue-700` |
| COMPLETED (season) | `bg-emerald-100` | `text-emerald-700` |
| ARCHIVED (season) | `bg-slate-200` | `text-slate-600` |

### Drill Type Colors

| Type | Color |
|---|---|
| CONDITIONING | orange |
| SKILL | blue |
| TACTICAL | purple |
| SCRIMMAGE | red |
| WARMUP | green |
| COOLDOWN | teal |
| OTHER | slate |

### Typography

- **Font**: Inter (Google Fonts, `subsets: ['latin']`)
- **Page titles**: `text-2xl font-bold text-slate-900`
- **Section headings**: `text-lg font-semibold text-slate-800`
- **Card titles**: `text-base font-semibold text-slate-900`
- **Body text**: `text-sm text-slate-700`
- **Muted text**: `text-sm text-slate-500`
- **Micro text**: `text-xs text-slate-400`

### Layout

- **Desktop**: 240px fixed sidebar (`bg-slate-900`) + `flex-1` main content area
- **Mobile**: Hidden sidebar, fixed bottom nav with 56px min-height tap targets
- **Max content width**: `max-w-screen-xl` with `px-4 py-6` padding
- **Responsive breakpoint**: `lg:` (1024px) for sidebar/bottom-nav toggle
- **Page header**: `flex items-center justify-between mb-6` — title left, action right

### Components

- **Cards**: `rounded-lg border bg-card shadow-sm` — hover states add `border-amber-300 shadow-sm`
- **Badges**: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium`
- **Sheets**: Right-side slide-in panels (240px+ wide) for create/edit forms
- **Empty states**: Centered icon + title + description + optional CTA

### Interaction Patterns

- **Create forms**: Always in a Sheet (slide-in panel), not a modal or inline
- **Delete actions**: Inline confirm (reveal Confirm/Cancel buttons in place) — no modal
- **Status changes**: Clickable badges for coaches; cycle forward through statuses
- **Filters**: URL-based via nuqs; persisted across page refreshes; no "Apply" button needed
- **Loading states**: Next.js `loading.tsx` files with `<LoadingSkeleton>` components
- **Toast notifications**: Bottom-right fixed stack; auto-dismiss after 4 seconds

---

## Architecture Decisions

### 1. Server Components Fetch Directly from DB, Not from API

**Decision**: Dashboard and page components call `lib/db/*.ts` functions directly. They do NOT call `/api/v1/` routes.

**Why**: API routes add a network hop, error handling overhead, and serialization cost for data the server already has access to. RSC can call Prisma directly — this is the whole point. The API exists for _external consumers_ (mobile apps, third-party integrations), not for the web frontend.

### 2. API Routes are External-Consumer-Only, at `/api/v1/`

**Decision**: All REST endpoints are versioned under `/api/v1/`.

**Why**: When the API evolves, we can introduce `/api/v2/` without breaking external consumers on v1. The version prefix signals the contract clearly.

### 3. Soft Delete for Drills

**Decision**: Drills are never `DELETE`d from the database. Instead, `deletedAt` is set.

**Why**: Coaches change their minds. Analytics and history matter. A coach who accidentally deletes a drill can have it recovered. The `deletedAt` index ensures queries remain fast.

### 4. `assigneeId` is a FK to `TeamMember.id`, not `clerkId`

**Decision**: `Drill.assigneeId` references `TeamMember.id`.

**Why**: A user can be a member of multiple teams. Assigning a drill should be specific to a team membership, not a global user identity. This prevents a player being assigned drills on a team they left.

### 5. Season Status Transitions Are One-Way

**Decision**: Seasons can only advance: `UPCOMING → ACTIVE → COMPLETED → ARCHIVED`. No backward transitions.

**Why**: Status represents real-world season lifecycle. If a season is completed, retroactively marking it active would create confusion. If you need to "revert", archive it and create a new season.

### 6. Server Actions in `lib/actions/`, not Inline

**Decision**: All `'use server'` actions live in `lib/actions/` files, each starting with `'use server'` at the top.

**Why**: Putting `'use server'` at the file top means every export in the file is a server action — cleaner than annotating each function. Co-locating in `lib/actions/` makes them easy to find and test.

### 7. Transaction for Team Creation

**Decision**: `dbCreateTeam` uses `prisma.$transaction` to create Team + HEAD_COACH membership atomically.

**Why**: A Team without a HEAD_COACH is invalid state. If the member insert fails, we don't want an orphaned team record.

---

## Domain Vocabulary

| Term | Definition |
|---|---|
| **Team** | A group of people playing the same sport together. Has a name, sport type, and optional description. |
| **Season** | A time-bounded period of activity for a team (e.g., "Spring 2025"). Has a status lifecycle. |
| **Drill** | A single practice activity within a season. Has a type, status, optional duration, and optional assignee. |
| **Roster** | The list of TeamMember records for a given team. |
| **Coach** | A TeamMember with role `HEAD_COACH` or `ASSISTANT_COACH`. Can manage drills, seasons, and roster. |
| **Player** | A TeamMember with role `PLAYER`. Can view drills. Cannot manage. |
| **HEAD_COACH** | Created automatically when a user creates a team. Only one per team. Cannot be removed via the API. |
| **ASSISTANT_COACH** | Added by a coach. Has the same permissions as HEAD_COACH except cannot remove the HEAD_COACH. |
| **Soft Delete** | Setting `deletedAt` to mark a record as deleted without removing it from the database. |
| **Status Transition** | Advancing a Season or Drill from one status to the next in a predefined one-way sequence. |

---

## File & Naming Conventions

```
playbook-reference/
├── app/
│   ├── (auth)/          # Auth-only pages, no sidebar
│   ├── (dashboard)/     # Authenticated app pages with sidebar
│   ├── api/v1/          # External REST API routes
│   ├── layout.tsx        # Root layout: ClerkProvider, NuqsAdapter, Toaster
│   ├── globals.css       # Tailwind directives + CSS variables
│   ├── error.tsx         # Root error boundary
│   └── not-found.tsx     # 404 page
├── components/
│   ├── layout/           # Sidebar, BottomNav, PageHeader, StatCard
│   ├── shared/           # EmptyState, LoadingSkeleton (reused everywhere)
│   ├── teams/            # TeamCard, TeamList, CreateTeamSheet
│   ├── seasons/          # SeasonCard, SeasonStatusBadge, CreateSeasonSheet
│   ├── drills/           # DrillCard, DrillList, DrillFilterBar, badges, sheets
│   ├── roster/           # RosterMemberCard, InvitePlayerSheet
│   └── ui/               # shadcn/ui primitives (Button, Card, Input, etc.)
├── lib/
│   ├── db/               # Prisma query functions — one file per domain
│   ├── actions/          # Server actions — one file per domain
│   ├── prisma.ts          # Singleton PrismaClient
│   ├── utils.ts           # cn() helper
│   ├── constants.ts       # Label maps, badge class maps
│   ├── validations.ts     # Zod schemas
│   ├── auth.ts            # requireAuth, error classes
│   └── api.ts             # success(), apiError(), handleApiError()
├── prisma/
│   └── schema.prisma
└── tests/
    ├── helpers/db.ts      # Test data factories
    ├── setup.ts           # Vitest setup + Clerk mock
    └── *.test.ts          # Test suites per API resource
```

**Naming rules**:
- Component files: `kebab-case.tsx`
- Page files: `page.tsx`, `layout.tsx`, `loading.tsx`
- DB functions: `db` prefix (e.g., `dbGetTeamsByUser`)
- Action functions: `action` prefix (e.g., `actionCreateTeam`)
- API handler exports: HTTP method names (`GET`, `POST`, `PATCH`, `DELETE`)

---

## Code Standards

1. **TypeScript strict mode**: `"strict": true` + `"noUncheckedIndexedAccess": true`. Array access returns `T | undefined` — handle it.
2. **No implicit any**: Every function parameter and return type must be inferable or explicitly typed.
3. **No `// TODO` or stub functions**: Every function has a complete implementation.
4. **Zod for all external input**: API route bodies, search params, form data — parse with Zod before use.
5. **Error wrapping in API routes**: Every route handler wraps with `try/catch` and calls `handleApiError(err)`.
6. **`requireAuth()` first**: Every protected route/action calls `requireAuth()` as the first async operation.
7. **Prisma queries in `lib/db/`**: No `prisma.*` calls in API routes, pages, or components.
8. **`deletedAt: null` in all drill queries**: Never query drills without `where: { deletedAt: null }`.

---

## MVP Scope

### In Scope

- Create and manage teams (with HEAD_COACH auto-assignment)
- Manage seasons per team (status lifecycle)
- Create, update, soft-delete drills per season
- Filter drills by status and assignee (URL-based)
- Roster management: add/remove assistant coaches and players
- Dashboard with stat counts
- Clerk authentication
- External REST API (`/api/v1/`) for all CRUD operations

### Out of Scope (for MVP)

- Email invitations (roster members added via Clerk User ID)
- Practice session scheduling
- Game scheduling
- Attendance tracking
- Media uploads (play diagrams)
- In-app messaging / comments
- Mobile native app
- Multi-language support
- Analytics / reporting dashboards

---

## Acceptance Standards

### [AUTO] — Verified by automated tests
- All API routes return correct HTTP status codes
- Auth is enforced on all protected routes
- Role-based access control is enforced (PLAYER cannot write)
- Soft delete excludes drills from queries
- Duplicate roster member returns 409
- Invalid status transitions return 400
- Zod validation rejects bad input

### [MANUAL] — Verified by human review
- UI renders correctly on mobile (bottom nav visible, no overflow)
- Toast notifications appear and auto-dismiss
- Sheet forms close after successful submission
- Filter bar updates URL without page reload
- Empty states render correctly with and without filters
- Loading skeletons appear during navigation

---

## Agent Instructions

When an AI agent works on this codebase, it MUST:

1. **Follow the architecture rules** — Server components call `lib/db/`, never the API.
2. **Keep `lib/db/` pure** — No auth checks in DB functions. Auth belongs in routes and actions.
3. **Use `handleApiError`** — Don't write custom error handling in route handlers. Throw known error types.
4. **Soft-delete correctly** — Always include `deletedAt: null` in drill `where` clauses.
5. **Validate with Zod before touching the DB** — Parse → then query. Never the reverse.
6. **Check team membership before data access** — Verify `isTeamMember` or `getUserRoleInTeam` before returning any team data.
7. **Never add TODO comments** — Incomplete code is a bug.
8. **Keep components small** — If a component exceeds ~150 lines, consider splitting.
