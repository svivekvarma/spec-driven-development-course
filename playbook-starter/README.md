# PlayBook — Starter Template

> The scaffolding is done. Now build it spec-first.

This is the starter template for the PlayBook capstone project from the
[Spec-Driven Development course](../README.md). All infrastructure is in place —
auth, database, API helpers, layout, design system. Your job is to spec and build
each feature.

---

## What's Already Set Up

| Layer | Status |
|-------|--------|
| Next.js 14 App Router + TypeScript | ✅ Ready |
| Clerk auth (sign-in, sign-up, middleware) | ✅ Ready |
| Prisma schema (Team, Season, Drill, Roster) | ✅ Ready |
| Tailwind CSS + shadcn/ui (new-york) | ✅ Ready |
| Dark sidebar layout + mobile bottom nav | ✅ Ready |
| `lib/auth.ts` — requireAuth(), error classes | ✅ Ready |
| `lib/api.ts` — success(), apiError(), handleApiError() | ✅ Ready |
| `lib/constants.ts` — enum label maps | ✅ Ready |
| `GET /api/v1/health` — example API route | ✅ Ready |
| Vitest test setup + DB helpers | ✅ Ready |

## What You Build

Following the [Module 08 capstone](../08-capstone/README.md), spec and implement:

| Step | Feature | Spec file |
|------|---------|-----------|
| 1 | Complete `CONSTITUTION.md` | — |
| 2 | Auth roles (HEAD_COACH / PLAYER) | `specs/01-auth.md` |
| 3 | Teams API + UI | `specs/02-teams.md` |
| 4 | Seasons API + UI | `specs/03-seasons.md` |
| 5 | Roster management | `specs/04-roster.md` |
| 6 | Drills API + UI | `specs/05-drills.md` |
| 7 | Drill filters | `specs/06-drill-filters.md` |
| 8 | Deploy to Vercel | `specs/07-deploy.md` |

---

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env.local
```

Fill in `.env.local`:
- **Supabase:** [supabase.com](https://supabase.com) → new project → Settings → Database → copy both connection strings
- **Clerk:** [clerk.com](https://clerk.com) → create application → copy API keys

### 3. Push the database schema
```bash
npm run db:push
```

### 4. Start the dev server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — sign in with Clerk, see the placeholder dashboard.

### 5. Run the health check
```bash
curl http://localhost:3000/api/v1/health
# → { "data": { "status": "ok", "timestamp": "..." } }
```

---

## Reference Implementation

Stuck? Compare your work against the complete implementation:
[`../playbook-reference/`](../playbook-reference/)

Don't peek until you've written your spec — the spec is the point.

---

## Workflow for Every Feature

1. Write the feature spec in `specs/[feature].md` (use `../templates/feature-spec.md`)
2. Generate a design prototype: see [Module 03](../03-design-system/README.md#design-validation--see-it-before-you-build-it)
3. Run the PTIV cycle (use `../templates/piv-checklist.md`)
4. Update `FEATURE_LOG.md` when done
