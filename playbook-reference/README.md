# PlayBook — Reference Implementation

PlayBook is a team management app for recreational league coaches. This is the **answer key** for the Spec-Driven Development course — a complete, production-quality Next.js full-stack application.

## Stack

- **Next.js 14** (App Router)
- **TypeScript** (strict mode)
- **Prisma 5** + PostgreSQL (Supabase)
- **Clerk v5** authentication
- **Tailwind CSS** + shadcn/ui (new-york)
- **nuqs** for URL state
- **Vitest** for tests

---

## Setup Guide

### 1. Clone and Install

```bash
git clone <repo-url> playbook-reference
cd playbook-reference
npm install
```

### 2. Configure Environment

Copy the example env file:

```bash
cp .env.example .env.local
```

Fill in all required values in `.env.local`:

```
# Supabase — get from your Supabase project dashboard
# DATABASE_URL: use the "Transaction" pooler connection string
# DIRECT_URL: use the "Session" (direct) connection string
DATABASE_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres"

# Clerk — get from https://dashboard.clerk.com
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."

# These are fixed — no need to change
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Testing — separate database for tests (NEVER use production)
TEST_DATABASE_URL="postgresql://..."
```

### 3. Set Up the Database

Push the schema to your Supabase database:

```bash
npm run db:push
```

Or, if you're using migrations:

```bash
npm run db:migrate
```

To browse your data visually:

```bash
npm run db:studio
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You'll be redirected to `/sign-in`.

### 5. Run Tests

Tests require a separate test database (configured in `TEST_DATABASE_URL`). Tests use the Vitest Node environment and mock Clerk auth.

```bash
npm run test
```

To run in watch mode:

```bash
npm run test:watch
```

To check types:

```bash
npm run typecheck
```

---

## Vercel Deployment

### Required Environment Variables

Set all of these in your Vercel project settings:

| Variable | Where to get it |
|---|---|
| `DATABASE_URL` | Supabase → Project → Settings → Database → "Transaction" pooler |
| `DIRECT_URL` | Supabase → Project → Settings → Database → "Session" pooler |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk Dashboard → API Keys |
| `CLERK_SECRET_KEY` | Clerk Dashboard → API Keys |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | `/dashboard` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | `/dashboard` |

### Build Command

The build command in `vercel.json` runs migrations before building:

```json
{ "buildCommand": "npx prisma migrate deploy && next build" }
```

This ensures your database schema is always up to date on deploy.

### Clerk Webhook (Optional)

If you want to sync Clerk user data to your database, configure a Clerk webhook pointing to `https://your-app.vercel.app/api/webhooks/clerk`. This is not required for the MVP.

---

## Project Structure

```
playbook-reference/
├── app/                    # Next.js App Router
│   ├── (auth)/             # Sign-in / Sign-up pages
│   ├── (dashboard)/        # Authenticated app pages
│   └── api/v1/             # External REST API
├── components/             # React components
│   ├── ui/                 # shadcn/ui primitives
│   ├── layout/             # Sidebar, PageHeader, StatCard
│   ├── teams/              # Team-specific components
│   ├── seasons/            # Season-specific components
│   ├── drills/             # Drill-specific components
│   └── roster/             # Roster-specific components
├── lib/
│   ├── db/                 # Prisma query functions
│   ├── actions/            # Server actions
│   ├── prisma.ts           # Singleton PrismaClient
│   ├── validations.ts      # Zod schemas
│   ├── auth.ts             # Auth helpers + error classes
│   ├── api.ts              # API response helpers
│   ├── constants.ts        # Label maps, badge classes
│   └── utils.ts            # cn() utility
├── prisma/
│   └── schema.prisma       # Database schema
├── specs/                  # Feature specifications
│   ├── 00-scaffolding.md
│   ├── 02-teams.md
│   ├── 05-drills.md
│   └── 06-drill-filters.md
├── tests/                  # Vitest test suites
│   ├── helpers/db.ts       # Test data factories
│   ├── setup.ts            # Vitest config + Clerk mock
│   └── *.test.ts           # API tests per resource
├── CONSTITUTION.md         # Architecture decisions + standards
└── README.md               # This file
```

---

## Architecture Principles

1. **Server components call `lib/db/` directly** — no API calls from RSC
2. **API routes (`/api/v1/`) are for external consumers only**
3. **All API responses**: success → `{ data: T }`, error → `{ error, code }`
4. **Server actions** in `lib/actions/` with `'use server'` at file top
5. **Soft delete drills** — `deletedAt != null` excluded from all queries
6. **`Drill.assigneeId` → `TeamMember.id`** — team-scoped assignments

Read `CONSTITUTION.md` for the full rationale behind each decision.
