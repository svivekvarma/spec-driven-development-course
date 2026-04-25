# Spec 00 — Scaffolding

## 1. Overview

This spec defines the foundational structure of the PlayBook application: folder layout, Prisma schema, API response shape, and environment setup. Getting this right once means every subsequent feature spec can assume a consistent, tested base.

**Feature**: Project scaffolding, database schema, API conventions  
**Status**: Complete (reference implementation)  
**Depends on**: Nothing

---

## 2. Motivation / User Story

As a developer starting the PlayBook project, I need a consistent project structure, a working database schema, and clear API conventions so that every feature I build follows the same patterns and I don't have to make architecture decisions from scratch.

---

## 3. Domain Model

### Entities

```
Team
  id, name, sportType, description, createdById, createdAt, updatedAt

TeamMember
  id, teamId, clerkId, role, name, email, joinedAt
  UNIQUE(teamId, clerkId)

Season
  id, teamId, name, status, startDate, endDate, createdById, createdAt, updatedAt

Drill
  id, seasonId, title, description, type, status, durationMin, assigneeId,
  createdById, deletedAt, createdAt, updatedAt
```

### Enums

| Enum | Values |
|---|---|
| SportType | FOOTBALL, BASKETBALL, SOCCER, BASEBALL, VOLLEYBALL, OTHER |
| TeamRole | HEAD_COACH, ASSISTANT_COACH, PLAYER |
| SeasonStatus | UPCOMING, ACTIVE, COMPLETED, ARCHIVED |
| DrillStatus | PLANNED, ACTIVE, DONE |
| DrillType | CONDITIONING, SKILL, TACTICAL, SCRIMMAGE, WARMUP, COOLDOWN, OTHER |

### Key Design Decisions

**Why `Drill.assigneeId → TeamMember.id` (not `clerkId`)?**  
A user can be on multiple teams. Assigning a drill must be scoped to a specific team membership, not a global user. This makes the assignment correctly team-scoped.

**Why `deletedAt` on Drill only?**  
Only Drills need a recovery path — coaches may accidentally delete them. Teams and seasons are managed more deliberately and hard-deletes are fine (cascades handle child records).

**Why `DIRECT_URL` in addition to `DATABASE_URL`?**  
Supabase connection pooler (used for serverless via `DATABASE_URL`) does not support all Prisma migration features. `DIRECT_URL` is a direct connection used by `prisma migrate`.

---

## 4. API Response Shape

All `/api/v1/` responses follow this contract:

### Success
```json
{ "data": <T> }
```

### Error
```json
{ "error": "<human-readable message>", "code": "<ApiErrorCode>" }
```

### Validation Error (400)
```json
{
  "error": "Validation failed",
  "code": "VALIDATION_ERROR",
  "fields": { "fieldName": "error message" }
}
```

### ApiErrorCode Values
- `UNAUTHORIZED` — No valid session (401)
- `FORBIDDEN` — Authenticated but lacking permission (403)
- `NOT_FOUND` — Resource doesn't exist (404)
- `VALIDATION_ERROR` — Input didn't pass schema validation (400)
- `CONFLICT` — Duplicate constraint violated (409)
- `INTERNAL_ERROR` — Unexpected server error (500)

---

## 5. Folder Structure

```
playbook-reference/
├── app/
│   ├── (auth)/
│   │   ├── layout.tsx                # Full-screen centered, dark bg
│   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   └── sign-up/[[...sign-up]]/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx                # Sidebar + main content layout
│   │   ├── dashboard/page.tsx
│   │   └── teams/
│   │       ├── page.tsx
│   │       ├── loading.tsx
│   │       └── [teamId]/
│   │           ├── page.tsx
│   │           └── seasons/[seasonId]/
│   │               ├── page.tsx
│   │               └── loading.tsx
│   ├── api/v1/
│   │   ├── health/route.ts
│   │   ├── teams/
│   │   │   ├── route.ts              # GET /teams, POST /teams
│   │   │   └── [teamId]/
│   │   │       ├── route.ts          # GET /teams/:id
│   │   │       └── roster/route.ts   # GET/POST /teams/:id/roster
│   │   ├── seasons/
│   │   │   ├── route.ts              # GET /seasons?teamId=, POST /seasons
│   │   │   └── [seasonId]/route.ts   # GET/PATCH /seasons/:id
│   │   └── drills/
│   │       ├── route.ts              # GET /drills?seasonId=, POST /drills
│   │       └── [drillId]/route.ts    # GET/PATCH/DELETE /drills/:id
│   ├── layout.tsx                    # Root: ClerkProvider, NuqsAdapter, Toaster
│   ├── globals.css
│   ├── error.tsx
│   └── not-found.tsx
├── components/
│   ├── layout/    sidebar, bottom-nav, page-header, stat-card
│   ├── shared/    empty-state, loading-skeleton
│   ├── teams/     team-card, team-list, create-team-sheet
│   ├── seasons/   season-card, season-status-badge, create-season-sheet
│   ├── drills/    drill-card, drill-list, drill-filter-bar, drill-*-badge, *-drill-sheet
│   ├── roster/    roster-member-card, invite-player-sheet
│   └── ui/        button, badge, card, input, label, textarea, select, sheet,
│                  skeleton, toast, toaster, use-toast, dialog, dropdown-menu
├── lib/
│   ├── db/        teams.ts, seasons.ts, drills.ts, roster.ts, dashboard.ts
│   ├── actions/   team-actions.ts, season-actions.ts, drill-actions.ts, roster-actions.ts
│   ├── prisma.ts
│   ├── utils.ts
│   ├── constants.ts
│   ├── validations.ts
│   ├── auth.ts
│   └── api.ts
├── prisma/schema.prisma
└── tests/
    ├── helpers/db.ts
    ├── setup.ts
    ├── health.test.ts
    ├── teams.test.ts
    ├── seasons.test.ts
    ├── roster.test.ts
    └── drills.test.ts
```

---

## 6. Environment Variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Supabase pooler URL (for app runtime) |
| `DIRECT_URL` | Supabase direct URL (for migrations) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk public key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | `/dashboard` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | `/dashboard` |
| `TEST_DATABASE_URL` | Separate test database (never production) |

---

## 7. Acceptance Criteria

### [AUTO] Automated Tests

- [ ] `GET /api/v1/health` returns `{ data: { status: "ok", timestamp: "<ISO>" } }` with status 200
- [ ] Health endpoint does not require authentication
- [ ] All error responses have `error` and `code` fields
- [ ] Validation errors have a `fields` object

### [MANUAL] Human Verification

- [ ] `npm run dev` starts without errors
- [ ] `npm run typecheck` passes with zero errors
- [ ] `npm run db:push` creates all tables correctly in Supabase
- [ ] Clerk sign-in redirects to `/dashboard` after login
- [ ] Unauthenticated requests to protected routes redirect to `/sign-in`
