# Spec 02 — Teams

## 1. Overview

Teams are the top-level organizational unit in PlayBook. A user can belong to multiple teams as different roles. Creating a team automatically enrolls the creator as `HEAD_COACH`.

**Feature**: Team creation, listing, and detail view  
**Status**: Complete (reference implementation)  
**Depends on**: Spec 00 (Scaffolding)

---

## 2. Motivation / User Story

**As a coach**, I want to create a team for my rec league squad so I can organize my players and seasons in one place.

**As a team member**, I want to see a list of teams I belong to so I can navigate to the right team quickly.

**As a non-member**, I should not be able to access another team's data even if I know the ID.

---

## 3. Domain Model

### Team

```typescript
{
  id: string          // cuid
  name: string        // 2–80 chars
  sportType: SportType
  description?: string // max 200 chars
  createdById: string  // Clerk userId of creator
  createdAt: DateTime
  updatedAt: DateTime
  members: TeamMember[]
  seasons: Season[]
}
```

### Creation Rules

- `name`: required, 2–80 characters
- `sportType`: required, must be a valid `SportType` enum value
- `description`: optional, max 200 characters
- On creation: a `TeamMember` record is automatically created for the creator with `role: HEAD_COACH`
- The Team + HEAD_COACH creation MUST be atomic (use `prisma.$transaction`)

### Access Rules

- Any authenticated user can create a team
- Only team members can view team details
- Only coaches (`HEAD_COACH` or `ASSISTANT_COACH`) can create seasons
- Only coaches can manage the roster

---

## 4. API Contract

### GET /api/v1/teams

Returns all teams where the authenticated user has a `TeamMember` record.

**Auth**: Required  
**Query params**: None

**Response 200**:
```json
{
  "data": [
    {
      "id": "cma...",
      "name": "Thunder Hawks",
      "sportType": "FOOTBALL",
      "description": "Monday night rec league",
      "createdById": "user_2abc",
      "createdAt": "2025-01-01T00:00:00.000Z",
      "updatedAt": "2025-01-01T00:00:00.000Z",
      "_count": { "members": 12, "seasons": 2 }
    }
  ]
}
```

**Response 401**: Unauthenticated

---

### POST /api/v1/teams

Creates a new team and enrolls the creator as HEAD_COACH.

**Auth**: Required  
**Request body**:
```json
{
  "name": "Thunder Hawks",
  "sportType": "FOOTBALL",
  "description": "Optional description"
}
```

**Response 201**:
```json
{
  "data": {
    "id": "cma...",
    "name": "Thunder Hawks",
    "sportType": "FOOTBALL",
    "createdById": "user_2abc"
  }
}
```

**Response 400**: Validation error  
```json
{
  "error": "Validation failed",
  "code": "VALIDATION_ERROR",
  "fields": { "name": "Name must be at least 2 characters" }
}
```

**Response 401**: Unauthenticated

---

### GET /api/v1/teams/:teamId

Returns full team details including members and seasons.

**Auth**: Required; user must be a team member  
**Path params**: `teamId`

**Response 200**:
```json
{
  "data": {
    "id": "cma...",
    "name": "Thunder Hawks",
    "sportType": "FOOTBALL",
    "members": [
      { "id": "...", "name": "Coach Bob", "role": "HEAD_COACH", "clerkId": "user_2abc" }
    ],
    "seasons": [
      { "id": "...", "name": "Spring 2025", "status": "ACTIVE", "_count": { "drills": 8 } }
    ],
    "_count": { "members": 1, "seasons": 1 }
  }
}
```

**Response 403**: Authenticated but not a team member  
**Response 404**: Team not found  
**Response 401**: Unauthenticated

---

## 5. UI Design

### Teams List Page (`/teams`)

- **Layout**: `PageHeader` (title "Teams", action: `<CreateTeamSheet>`) + `<TeamList>`
- **Grid**: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4`
- **TeamCard**: Shows name, sport badge, member count, season count
- **Empty state**: "No teams yet" with Users icon

### Team Detail Page (`/teams/[teamId]`)

- **Header**: Team name + sport badge + optional description
- **Sections** (not tabs): Seasons list + Roster list
- **Seasons section**: `<CreateSeasonSheet>` button (coaches only)
- **Roster section**: `<InvitePlayerSheet>` button (coaches only)

### CreateTeamSheet

- Opens from "New Team" button (amber)
- Fields: Name (text), Sport (select), Description (textarea, optional)
- On success: toast "Team created!" + `router.refresh()` + close sheet
- Validation errors displayed inline below form

---

## 6. Lib Functions

### `lib/db/teams.ts`

```typescript
dbGetTeamsByUser(clerkId: string)
  → Team[] with _count: { members, seasons }

dbGetTeamById(teamId: string)
  → Team with members, seasons (with _count.drills)

dbCreateTeam(data: CreateTeamInput, clerkId: string, coachName?: string)
  → Team (via $transaction with HEAD_COACH member)

dbGetUserRoleInTeam(teamId: string, clerkId: string)
  → { role: TeamRole, id: string } | null

dbIsTeamMember(teamId: string, clerkId: string)
  → boolean
```

### `lib/actions/team-actions.ts`

```typescript
actionCreateTeam(formData)
  → { success: true, data: Team } | { success: false, error: string }

actionGetMyTeams()
  → { success: true, data: Team[] } | { success: false, error: string }
```

---

## 7. Acceptance Criteria

### [AUTO] Automated Tests (`tests/teams.test.ts`)

- [ ] `GET /api/v1/teams` returns empty array when user has no teams
- [ ] `GET /api/v1/teams` returns user's teams (with `_count`)
- [ ] `GET /api/v1/teams` returns 401 when unauthenticated
- [ ] `GET /api/v1/teams` does NOT return other users' teams
- [ ] `POST /api/v1/teams` creates team and returns 201
- [ ] `POST /api/v1/teams` auto-creates HEAD_COACH membership
- [ ] `POST /api/v1/teams` returns 400 when `name` is missing
- [ ] `POST /api/v1/teams` returns 400 when `name` is 1 character
- [ ] `POST /api/v1/teams` returns 400 when `sportType` is invalid
- [ ] `POST /api/v1/teams` returns 401 when unauthenticated
- [ ] `GET /api/v1/teams/:teamId` returns team details for member
- [ ] `GET /api/v1/teams/:teamId` returns 403 when not a member
- [ ] `GET /api/v1/teams/:teamId` returns 404 for non-existent team
- [ ] `GET /api/v1/teams/:teamId` returns 401 when unauthenticated

### [MANUAL] Human Verification

- [ ] Teams page renders correctly with multiple teams in grid layout
- [ ] CreateTeamSheet opens/closes correctly
- [ ] Sport type select shows all options
- [ ] After creating team, navigating to `/teams/[id]` shows correct data
- [ ] Non-member visiting `/teams/[id]` is redirected (not shown a 403 error page)
- [ ] Team card shows correct member and season counts
