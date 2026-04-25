# Spec 05 — Drills

## 1. Overview

Drills are the core unit of work in PlayBook. A drill represents a single practice activity within a season. Coaches create and manage drills; players view them. Drills support soft deletion to preserve history.

**Feature**: Drill CRUD with soft delete, status management, assignee  
**Status**: Complete (reference implementation)  
**Depends on**: Spec 00 (Scaffolding), Spec 02 (Teams), Spec 03 (Seasons)

---

## 2. Motivation / User Story

**As a coach**, I want to add drills to a season so my players know what we're working on at each practice.

**As a coach**, I want to assign drills to specific players so they know which activities are theirs to lead.

**As a coach**, I want to mark drills as Active or Done so I can track practice progress in real time.

**As a player**, I want to view drills assigned to the team or specifically to me so I can prepare for practice.

**As a coach**, I want to delete a drill without permanently losing it, in case I make a mistake.

---

## 3. Domain Model

### Drill

```typescript
{
  id: string           // cuid
  seasonId: string     // FK to Season.id
  title: string        // 3–80 chars
  description?: string // max 500 chars
  type: DrillType
  status: DrillStatus  // default: PLANNED
  durationMin?: number // 1–180, optional
  assigneeId?: string  // FK to TeamMember.id (nullable)
  createdById: string  // Clerk userId
  deletedAt?: DateTime // null = not deleted
  createdAt: DateTime
  updatedAt: DateTime
  assignee?: { id: string, name: string } | null
}
```

### Soft Delete

Deleting a drill sets `deletedAt = new Date()`. It is never removed from the database.

All queries MUST include `where: { deletedAt: null }` to exclude soft-deleted drills.

### Status Lifecycle

```
PLANNED → ACTIVE → DONE
```

Status does NOT have to be sequential (can jump from PLANNED to DONE). It's a label, not an enforced state machine (unlike Season status).

### Assignee Rules

- `assigneeId` references `TeamMember.id`, NOT `clerkId`
- If `assigneeId` is provided on create/update, it MUST belong to the same team as the season
- Deleting a team member sets `assigneeId = null` on all their drills (cascade: SetNull)

---

## 4. API Contract

### GET /api/v1/drills?seasonId=&status=&assigneeId=

Returns all non-deleted drills for a season. Supports optional filters.

**Auth**: Required; user must be a team member  
**Query params**:
- `seasonId` (required): Season ID
- `status` (optional): `PLANNED | ACTIVE | DONE`
- `assigneeId` (optional): TeamMember ID

**Response 200**:
```json
{
  "data": [
    {
      "id": "clx...",
      "seasonId": "clx...",
      "title": "Passing Routes",
      "description": "Focus on timing with the receiver",
      "type": "SKILL",
      "status": "PLANNED",
      "durationMin": 30,
      "assigneeId": "clx...",
      "assignee": { "id": "clx...", "name": "Alex Johnson" },
      "deletedAt": null,
      "createdAt": "2025-01-01T00:00:00.000Z",
      "updatedAt": "2025-01-01T00:00:00.000Z"
    }
  ]
}
```

**Response 400**: Missing `seasonId`  
**Response 403**: Not a team member  
**Response 404**: Season not found  
**Response 401**: Unauthenticated

---

### POST /api/v1/drills

Creates a new drill.

**Auth**: Required; user must be HEAD_COACH or ASSISTANT_COACH  
**Request body**:
```json
{
  "seasonId": "clx...",
  "title": "Passing Routes",
  "type": "SKILL",
  "description": "Focus on timing",
  "durationMin": 30,
  "assigneeId": "clx..." 
}
```

**Validation rules**:
- `seasonId`: required
- `title`: 3–80 chars, required
- `type`: valid DrillType enum, required
- `description`: optional, max 500 chars
- `durationMin`: optional, integer 1–180
- `assigneeId`: optional, must be a TeamMember in the same team

**Response 201**: Created drill  
**Response 400**: Validation error  
**Response 403**: Player attempting to create, or assigneeId not in team  
**Response 404**: Season not found  
**Response 401**: Unauthenticated

---

### GET /api/v1/drills/:drillId

Returns a single drill.

**Auth**: Required; user must be a team member  
**Path params**: `drillId`

**Response 200**: Drill with assignee  
**Response 404**: Drill not found OR `deletedAt` is set  
**Response 403**: Not a team member  
**Response 401**: Unauthenticated

---

### PATCH /api/v1/drills/:drillId

Partially updates a drill. All fields optional.

**Auth**: Required; user must be HEAD_COACH or ASSISTANT_COACH  
**Request body** (all optional):
```json
{
  "title": "Updated Title",
  "type": "TACTICAL",
  "description": "New description",
  "durationMin": 45,
  "assigneeId": "clx...",
  "status": "ACTIVE"
}
```

**Validation rules**: Same as POST but all fields optional. `assigneeId` must belong to the team if provided.

**Response 200**: Updated drill  
**Response 400**: Validation error  
**Response 403**: Player attempting, or new assigneeId not in team  
**Response 404**: Drill not found or deleted  
**Response 401**: Unauthenticated

---

### DELETE /api/v1/drills/:drillId

Soft-deletes a drill (sets `deletedAt`).

**Auth**: Required; user must be HEAD_COACH or ASSISTANT_COACH  
**Path params**: `drillId`

**Response 200**:
```json
{ "data": { "id": "clx...", "deletedAt": "2025-06-01T10:00:00.000Z" } }
```

**Response 403**: Player attempting  
**Response 404**: Drill not found or already deleted  
**Response 401**: Unauthenticated

---

## 5. Visual Design

### DrillCard

- Compact card layout (no CardHeader, tight padding)
- Row layout: left = content, right = actions (coaches only)
- Title in `text-sm font-medium text-slate-900`
- Type badge (`<DrillTypeBadge>`) + status badge (`<DrillStatusBadge>`) inline with title
- Assignee: User icon + name (or "Unassigned")
- Duration: Clock icon + "N min" (hidden if not set)
- Description: up to 2 lines (`line-clamp-2`), `text-xs text-slate-400`
- Coach actions: `...` dropdown with Edit / Delete
- Delete: inline confirm (no modal) — show Confirm/Cancel buttons in place

### DrillStatusBadge

- **For coaches**: Clickable badge that cycles `PLANNED → ACTIVE → DONE → PLANNED`
- **For players**: Static badge, no click handler
- Tooltip: "Click to advance to [next status]"
- Optimistic update: status changes immediately, reverts on error

### DrillTypeBadge

Static, color-coded by type:

| Type | Color |
|---|---|
| CONDITIONING | orange |
| SKILL | blue |
| TACTICAL | purple |
| SCRIMMAGE | red |
| WARMUP | green |
| COOLDOWN | teal |
| OTHER | slate |

---

## 6. Lib Functions

### `lib/db/drills.ts`

```typescript
dbGetDrillsBySeason(seasonId: string, filters?: { status?: DrillStatus, assigneeId?: string })
  → Drill[] with assignee (always where: { deletedAt: null })

dbGetDrillById(drillId: string)
  → Drill with assignee + season (for teamId lookup)

dbCreateDrill(data: CreateDrillInput & { createdById: string })
  → Drill with assignee

dbPatchDrill(drillId: string, data: PatchDrillInput)
  → Drill with assignee

dbSoftDeleteDrill(drillId: string)
  → Drill with deletedAt set
```

### `lib/actions/drill-actions.ts`

```typescript
actionCreateDrill(formData)
  → { success: true, data: Drill } | { success: false, error: string }

actionPatchDrill(drillId: string, formData)
  → { success: true, data: Drill } | { success: false, error: string }

actionUpdateDrillStatus(drillId: string, status: string)
  → { success: true, data: Drill } | { success: false, error: string }

actionSoftDeleteDrill(drillId: string)
  → { success: true, data: { id, deletedAt } } | { success: false, error: string }
```

---

## 7. Acceptance Criteria

### [AUTO] Automated Tests (`tests/drills.test.ts`)

- [ ] `GET /api/v1/drills` returns drills for the season
- [ ] `GET /api/v1/drills` excludes soft-deleted drills
- [ ] `GET /api/v1/drills` filters by `status`
- [ ] `GET /api/v1/drills` filters by `assigneeId`
- [ ] `GET /api/v1/drills` returns 400 when `seasonId` is missing
- [ ] `GET /api/v1/drills` returns 403 when not a team member
- [ ] `POST /api/v1/drills` creates drill and returns 201
- [ ] `POST /api/v1/drills` returns 400 when title is < 3 chars
- [ ] `POST /api/v1/drills` returns 400 when type is invalid
- [ ] `POST /api/v1/drills` returns 400 when `durationMin` > 180
- [ ] `POST /api/v1/drills` returns 400 when `assigneeId` not in team
- [ ] `POST /api/v1/drills` returns 403 when player creates
- [ ] `GET /api/v1/drills/:id` returns drill details
- [ ] `GET /api/v1/drills/:id` returns 404 for non-existent
- [ ] `GET /api/v1/drills/:id` returns 404 for soft-deleted drill
- [ ] `PATCH /api/v1/drills/:id` partially updates drill
- [ ] `PATCH /api/v1/drills/:id` returns 403 when player patches
- [ ] `DELETE /api/v1/drills/:id` sets `deletedAt`
- [ ] `GET /api/v1/drills/:id` returns 404 after `DELETE`
- [ ] `DELETE /api/v1/drills/:id` returns 403 when player deletes

### [MANUAL] Human Verification

- [ ] DrillCard renders correctly: type badge, status badge, assignee, duration
- [ ] Status badge advances on click (coach only)
- [ ] Status badge is not clickable for players
- [ ] Delete shows inline confirm (no modal), not the dropdown
- [ ] Edit sheet pre-populates all fields from the drill
- [ ] After edit, drill card refreshes with new values
- [ ] After delete, drill card disappears from the list
- [ ] Toast notifications appear after create/edit/delete
