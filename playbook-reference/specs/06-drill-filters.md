# Spec 06 — Drill Filters

## 1. Overview

Drill filters allow coaches and players to narrow the drill list on the season detail page. Filters are URL-based (via nuqs) so they persist on page refresh and can be shared via URL.

**Feature**: URL-based drill filtering by status and assignee  
**Status**: Complete (reference implementation)  
**Depends on**: Spec 05 (Drills)

---

## 2. Motivation / User Story

**As a coach**, I want to filter drills by status (Planned / Active / Done) so I can see what's been completed and what still needs attention.

**As a coach**, I want to filter drills by player so I can see at a glance how many drills are assigned to a specific team member.

**As a user**, I want my filters to persist when I refresh the page so I don't lose my context.

**As a coach with no results**, I want to see a helpful message that distinguishes between "no drills exist" and "no drills match the filter" so I know whether to create drills or adjust my filter.

---

## 3. URL Parameter Design

Filters are stored in the URL query string. This means:
- They persist on browser refresh
- They can be bookmarked / shared
- They work with the browser back/forward buttons
- Server components can read them directly from `searchParams`

### Parameters

| Parameter | Values | Default |
|---|---|---|
| `status` | `PLANNED`, `ACTIVE`, `DONE` | none (all statuses) |
| `assigneeId` | TeamMember ID string | none (all members) |

### Example URLs

```
/teams/abc/seasons/xyz               → All drills
/teams/abc/seasons/xyz?status=PLANNED → Planned drills only
/teams/abc/seasons/xyz?assigneeId=def → Drills assigned to member def
/teams/abc/seasons/xyz?status=ACTIVE&assigneeId=def → Both filters applied
```

---

## 4. nuqs Usage

The `DrillFilterBar` component uses `useQueryState` from nuqs:

```typescript
const [status, setStatus] = useQueryState('status')
const [assigneeId, setAssigneeId] = useQueryState('assigneeId')
```

`nuqs` automatically:
- Reads the current URL parameter on mount
- Updates the URL when `setStatus(value)` is called
- Clears the parameter when `setStatus(null)` is called
- Does NOT cause a full page reload (uses Next.js router)

The `NuqsAdapter` from `nuqs/adapters/next/app` must be present in `app/layout.tsx` for this to work.

---

## 5. Filter Combinations

Filters are AND-ed together. All active filters must match:

| Active Filters | Behavior |
|---|---|
| None | Returns all non-deleted drills |
| `status=PLANNED` | Returns only PLANNED drills |
| `assigneeId=abc` | Returns only drills assigned to member `abc` |
| `status=ACTIVE&assigneeId=abc` | Returns only ACTIVE drills assigned to `abc` |

On the server, this translates to Prisma:
```typescript
prisma.drill.findMany({
  where: {
    seasonId,
    deletedAt: null,
    ...(status ? { status } : {}),
    ...(assigneeId ? { assigneeId } : {}),
  }
})
```

---

## 6. Two Empty States

The `DrillList` component renders different empty states depending on whether filters are active:

### Empty State A — No Drills At All (`hasActiveFilters = false`)

```
[ ListX icon ]
No drills yet
Time to draw up some plays!
```

Use when: the season has no drills at all (unfiltered count is 0).

### Empty State B — No Matches (`hasActiveFilters = true`)

```
[ Filter icon ]
No drills match your filters
Try adjusting or clearing the filters

[ Clear Filters button ]
```

Use when: drills exist but none match the current filter combination.

The `hasActiveFilters` prop is computed server-side from `searchParams`:
```typescript
const hasActiveFilters = !!(searchParams.status || searchParams.assigneeId)
```

---

## 7. Visual Design — Filter Bar

The `DrillFilterBar` component renders a compact filter area above the drill list.

### Layout

```
┌─────────────────────────────────────────────────────────┐
│  [All] [Planned] [Active] [Done]    [All Players ▼]  [Clear ×] │
└─────────────────────────────────────────────────────────┘
```

- Container: `flex flex-wrap items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200`
- Status buttons: pill-shaped ghost buttons, active state gets `bg-white shadow-sm border`
- Assignee: `<Select>` dropdown, width `w-44`, shows "All Players" as default
- "Clear filters": `text-slate-500 hover:text-slate-700`, only visible when a filter is active, aligned to the right (`ml-auto`)

### Status Button States

```
[All]          ← no filter active (bold/highlighted)
[Planned]      ← status=PLANNED active (bold/highlighted)
[Active]       ← status=ACTIVE active
[Done]         ← status=DONE active
```

Clicking an active status button clears it (sets to null). This acts as a toggle.

### Responsiveness

- Wraps to multiple lines on small screens (`flex-wrap`)
- Filter bar is full-width on all screen sizes

---

## 8. Server-Side Filtering

The season detail page (`app/(dashboard)/teams/[teamId]/seasons/[seasonId]/page.tsx`) reads `searchParams` directly:

```typescript
export default async function SeasonDetailPage({
  params,
  searchParams,
}: {
  params: { teamId: string; seasonId: string }
  searchParams: { status?: string; assigneeId?: string }
}) {
  // Build type-safe filters
  const filters: { status?: DrillStatus; assigneeId?: string } = {}
  if (searchParams.status && isValidDrillStatus(searchParams.status)) {
    filters.status = searchParams.status as DrillStatus
  }
  if (searchParams.assigneeId) {
    filters.assigneeId = searchParams.assigneeId
  }

  const drills = await dbGetDrillsBySeason(params.seasonId, filters)
```

This means filtering is done at the database level (not in JS), and the page re-renders server-side on navigation.

---

## 9. Acceptance Criteria

### [AUTO] Automated Tests

- [ ] `GET /api/v1/drills?seasonId=&status=PLANNED` returns only PLANNED drills
- [ ] `GET /api/v1/drills?seasonId=&status=ACTIVE` returns only ACTIVE drills
- [ ] `GET /api/v1/drills?seasonId=&assigneeId=abc` returns only drills assigned to `abc`
- [ ] `GET /api/v1/drills?seasonId=&status=DONE&assigneeId=abc` returns intersection
- [ ] `GET /api/v1/drills?seasonId=` (no filters) returns all non-deleted drills

### [MANUAL] Human Verification

- [ ] Clicking "Planned" shows only PLANNED drills (page rerenders)
- [ ] Clicking an active status button clears the filter
- [ ] Selecting an assignee from dropdown filters the list
- [ ] Filter values persist after browser refresh
- [ ] "Clear filters" button resets both filters to null and returns to full list
- [ ] "Clear filters" button is only visible when at least one filter is active
- [ ] Empty state A ("No drills yet") appears when unfiltered and no drills exist
- [ ] Empty state B ("No drills match your filters") appears when filtered and no results
- [ ] Empty state B has a working "Clear Filters" button
- [ ] Filter bar renders correctly on mobile (wraps if needed, full width)
- [ ] Filter state is reflected in the URL (can be bookmarked)
