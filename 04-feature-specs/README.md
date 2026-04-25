# Module 04 — Feature Specs 📋

> "A feature spec is a contract between you and the agent. Write it before you ask for a single line of code."

---

## What Is a Feature Spec?

A feature spec is a focused document (50–200 lines) that describes one feature completely enough that an agent can implement it without guessing.

If the constitution answers "what are we building overall," the feature spec answers "what does *this* feature do, exactly."

---

## The Seven Sections of a Feature Spec

### 1. Summary
One sentence. What does this feature do and who does it serve?

### 2. User Stories
2–5 user stories in standard format. These define the *why*.

### 3. Data Model
Tables, fields, types, relationships. Exact names — these become your code.

### 4. API Contract
The REST endpoints this feature introduces or modifies. Request shape, response shape, auth requirements, error codes. Required for any feature that touches data.

### 5. UI / UX Behavior
What the user sees and does. Two subsections: **Visual Design** (which components, which tokens, responsive layout) and the step-by-step behavioral flow.

### 6. Edge Cases & Validation
What can go wrong? What are the rules? What happens in empty states, error states, loading states?

### 7. Acceptance Criteria
A checklist. Tagged `[AUTO]` (agent writes a test) or `[MANUAL]` (requires human verification). The feature is done when every item is checked.

---

## Scenario: PlayBook — "Add Drill to Season" Feature Spec 🏈

Here's what a weak spec looks like vs. a strong one.

### Weak Spec (Vibe Coding)
> "Add a way for coaches to add drills to a season."

The agent builds a form with a text input. No type, no assignee, no validation, no empty state, no API contract. You spend 45 minutes adding back everything it missed.

---

### Strong Spec

```markdown
# Feature: Add Drill to Season

## Summary
A coach can add a new drill to a season, setting its title, type, duration,
and optional assigned player.

## User Stories
- As a head coach, I can add a drill to a season so I can plan practice
- As a coach, I can assign a drill to a specific player so they know what to work on
- As a player, I see drills assigned to me so I know what to prepare
- As a coach, I see inline validation errors so I know exactly what to fix

## Data Model

### Drill table (new)
\`\`\`prisma
model Drill {
  id          String     @id @default(cuid())
  title       String     // required, 3–80 chars
  type        DrillType  @default(CONDITIONING)
  durationMin Int?       // optional, 1–180 minutes
  status      DrillStatus @default(PLANNED)
  notes       String?    // optional, max 500 chars
  assigneeId  String?    // nullable FK → User (must be on team roster)
  seasonId    String     // required FK → Season
  createdBy   String     // FK → User (must be a coach)
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt

  assignee    User?      @relation("DrillAssignee", fields: [assigneeId], references: [id])
  season      Season     @relation(fields: [seasonId], references: [id])
  creator     User       @relation("DrillCreator", fields: [createdBy], references: [id])
}

enum DrillType {
  CONDITIONING
  TECHNIQUE
  SCRIMMAGE
  FILM_STUDY
  STRATEGY
}

enum DrillStatus {
  PLANNED
  ACTIVE
  DONE
}
\`\`\`

## API Contract

### POST /api/v1/seasons/:seasonId/drills
Auth: Required (Clerk JWT). User must be a coach on the team.
Body:
  {
    title: string          // required, 3–80 chars
    type: DrillType        // required
    durationMin?: number   // optional, 1–180
    notes?: string         // optional, max 500 chars
    assigneeId?: string    // optional, must be a roster member
  }
Response 201:
  { data: Drill }
Response 400:
  { error: "Validation failed", code: "VALIDATION_ERROR",
    fields: { title?: string, type?: string, durationMin?: string } }
Response 401: { error: "Unauthorized", code: "UNAUTHORIZED" }
Response 403: { error: "Forbidden", code: "FORBIDDEN" }
  (user is authenticated but is not a coach on this team)

## UI Behavior

### Visual Design
- Layout: full-width drill list, single column on mobile, max 1200px on desktop
- "Add Drill" button: `<Button variant="default">` — amber fill (accent token), top-right of list header
- Slide-over: `<Sheet>` from right — 480px wide on desktop, full-width on mobile
- Status badge: `<Badge variant="outline">` — class from design system tokens:
  - planned → `bg-slate-100 text-slate-700`
  - active  → `bg-amber-100 text-amber-700`
  - done    → `bg-emerald-100 text-emerald-700`
- Empty state: centered, `ListX` icon (lucide), "No drills yet. Time to draw up some plays! 🏈"

**Entry point:** "Add Drill" button in the season detail page (top-right of drill list).

**Interaction:** Opens a slide-over panel (not a modal — the drill list must remain visible).

**Form fields:**
1. Title (required) — text input, placeholder "Name this drill..."
2. Type (required) — segmented control: Conditioning | Technique | Scrimmage | Film Study | Strategy
   Default: Conditioning
3. Duration (optional) — number input with "min" label, placeholder "45"
4. Notes (optional) — textarea, max 500 chars, character counter at 400+
5. Assign to (optional) — searchable select showing roster players with their jersey numbers
   If no players on roster: field hidden entirely (not shown as empty select)

**Submit behavior:**
- "Add Drill" button triggers server action → also calls POST /api/v1/seasons/:id/drills
- Button shows spinner + disabled state during submission
- On success: panel closes, drill optimistically added to list with PLANNED badge
- On error: toast "Couldn't add drill. Check your connection and try again."

**Cancel:** "Cancel" button or Escape key closes panel, no save, no confirmation needed.

## Edge Cases & Validation

| Scenario | Expected Behavior |
|----------|------------------|
| Title empty | Inline error: "Give this drill a name" |
| Title < 3 chars | Inline error: "Drill name must be at least 3 characters" |
| Title > 80 chars | Character counter turns red at 75+; submit disabled at 80 |
| Duration = 0 | Inline error: "Duration must be at least 1 minute" |
| Duration > 180 | Inline error: "That's a long practice — max 180 minutes" |
| Notes > 500 chars | Counter turns red; additional input blocked |
| Assignee not on roster | Server returns 400; show "That player isn't on this season's roster" |
| Coach leaves team mid-form | Server returns 403; show "You no longer have permission to add drills" |
| Network error on submit | Toast error; panel stays open; all form values preserved |
| No roster players | Assignee field hidden; not shown as empty select |

### Permission Rules
- Only users with role HEAD_COACH or ASSISTANT_COACH on the team can add drills
- Players (role: PLAYER) see the "Add Drill" button as disabled with tooltip "Coaches only"

## Acceptance Criteria
- [AUTO] POST /api/v1/seasons/:id/drills returns 201 with valid body
- [AUTO] POST returns 400 when title is missing
- [AUTO] POST returns 400 when title is under 3 chars
- [AUTO] POST returns 401 with no auth header
- [AUTO] POST returns 403 when authenticated user is a player (not coach)
- [AUTO] POST returns 400 when assigneeId is not on the season's roster
- [MANUAL] "Add Drill" button opens slide-over (not modal)
- [MANUAL] All five form fields present with correct defaults
- [MANUAL] Title validates on blur and on submit attempt
- [MANUAL] Character counter visible at 75+ chars for title
- [MANUAL] Duration field rejects 0 and values over 180
- [MANUAL] Assignee field hidden when no roster players exist
- [MANUAL] Submit shows loading state; button disabled during submission
- [MANUAL] Success closes panel; drill appears in list without full page reload
- [MANUAL] Error toast shown; form data preserved on failure
- [MANUAL] Escape key and Cancel button both close panel
- [MANUAL] Keyboard accessible — tab order correct through all fields
- [MANUAL] Players see disabled "Add Drill" button with "Coaches only" tooltip
```

---

## The `[AUTO]` / `[MANUAL]` Tag System

Every acceptance criterion gets one of two tags:

**`[AUTO]`** — the agent writes a Vitest test for this before implementing. API contracts, validation rules, permission checks, error responses. These are deterministic and agent-testable.

**`[MANUAL]`** — requires a human to verify. Visual appearance, keyboard behavior, loading states, accessibility feel. The agent marks these UNTESTABLE in the validation report.

This tagging system does two things:
1. Forces you to think during spec-writing about what's testable vs. not
2. Gives the agent clear instructions on what to automate vs. what to flag for you

---

## The Collaborative Spec Session

Don't write specs from scratch every time. Use a collaborative session:

```
I'm building an "Add Drill to Season" feature for PlayBook — a sports team manager.

Read CONSTITUTION.md, then ask me questions until you have enough information
to write a complete feature spec with all seven sections:
summary, user stories, data model, API contract, UI behavior, edge cases,
and acceptance criteria (tagged [AUTO] or [MANUAL]).

Don't write the spec yet — just ask questions first.
```

The agent interviews you. You answer. Then:

```
Now write the complete spec based on my answers.
Save it to specs/add-drill.md.
```

Review, refine, done. 15 minutes. Prevents hours of rework.

---

## Spec Anti-Patterns

### Anti-Pattern: The Behavioral Blob
> "The drill form should work well and handle errors properly and look good on mobile."

"Work well," "properly," and "look good" are undefined. Replace with exact criteria.

---

### Anti-Pattern: Implementation Instructions Masquerading as Specs
> "Create a React component that uses useState for the form and calls POST /api/v1/drills."

You're speccing the implementation. Spec the *behavior*, not the code. The agent chooses implementation. You specify outcomes, rules, and contracts.

---

### Anti-Pattern: Missing Empty States
> "Show a list of drills for the season."

What if there are no drills yet? A spec that omits empty states ships an ugly blank screen.

Always ask: *what does the user see when there's no data?*

---

### Anti-Pattern: Happy Path Only
Specs that only cover the happy path break on the unhappy path. Network errors. Permission denials. Invalid data. Concurrent edits. Always add an edge cases table. Think of it like a coach who only game-plans for when everything goes right — that team loses.

---

## Exercises

### Exercise 3.1 — Spec a Feature End-to-End

Pick one and write a complete feature spec using `../templates/feature-spec.md`:

**Option A:** "Edit Drill" — a coach can change a drill's title, type, duration, and assignee.

**Option B:** "Season Settings" — a coach can rename a season, change its start/end dates, and archive it.

**Option C:** "Drill Filters" — a coach can filter the drill list by status and/or assigned player; filter state persists in the URL.

Spend 20 minutes. Then give the spec to your agent and ask: "What's missing or ambiguous in this spec?"

---

### Exercise 3.2 — Spec Interview Practice

Run this prompt with your agent:

```
I want to build a "game schedule" feature for PlayBook — a sports team manager.
Read CONSTITUTION.md, then ask me 10 questions that, once answered,
would give you everything needed to write a complete feature spec
with all seven sections including an API contract.
```

Answer the questions. Then have the agent generate the spec. Review it — did it capture everything you intended? What did it get wrong?

---

### Exercise 3.3 — Acceptance Criteria Tagging

Take the "Add Drill" spec's acceptance criteria above. For each criterion:
1. Confirm the [AUTO] / [MANUAL] tag is correct
2. For [AUTO] criteria: write the Vitest test description (not the code — just the test name)
3. For [MANUAL] criteria: write the manual test step ("Navigate to season page → click Add Drill → verify...")

This exercise shows how a tight spec turns directly into both an automated test suite and a manual QA checklist.

---

### Exercise 3.4 — Fix This Spec

Here's a bad spec for a "Remove Player from Roster" feature. Identify every problem and rewrite it:

```markdown
# Remove Player

Coaches should be able to remove players from the roster.
Add a remove button. Make sure it confirms before removing.
Show a success message when done.
```

Problems to find (there are at least 8):
- Where is the remove button?
- What does "confirms" look like? (dialog? inline confirm? undo toast?)
- What happens to drills already assigned to this player?
- What if the player is the last person on the roster?
- Can players remove themselves?
- What does the success message say and where does it appear?
- Is this a soft remove (can re-invite) or hard delete?
- What's the API contract?

---

## The Spec → Prototype → Prompt Pattern

Once a spec is written, validate the visual design before committing to implementation. The full sequence:

**Step 1 — Design validation** (for any new page or layout pattern):
```
Read CONSTITUTION.md and specs/add-drill.md.

Generate a static HTML prototype at prototypes/add-drill.html showing:
1. The drill list with 3 sample drills (planned/active/done badges)
2. The "Add Drill" slide-over open with all 5 fields visible

Rules: Tailwind from CDN, match constitution color tokens, no JavaScript.
```

Open it, review it, update the spec if anything is off. When the prototype matches your intent, move to implementation.

**Step 2 — Implementation:**
```
Implement the "Add Drill" feature per specs/add-drill.md.
Read the spec and CONSTITUTION.md before writing any code.
Write the [AUTO] tests first (they should fail).
Then implement until the tests pass.
Show me your plan first — list the files you'll create or modify.
```

That's the entire implementation prompt. The spec — validated against a prototype — does the heavy lifting.

---

## Key Takeaways

- Feature specs have 7 sections — don't skip the API contract or edge cases
- Tag acceptance criteria [AUTO] or [MANUAL] during spec writing, not after
- Use the agent to help write specs — collaborative interviews take 15 minutes
- Happy path only = brittle feature. Edge cases are where real apps live.
- Specs translate directly to test suites — that's not a coincidence

---

## 📚 Resources & Setup

### Schema & API Design Tools
| Tool | Use | Link |
|------|-----|------|
| [Prisma Schema](https://www.prisma.io/docs/concepts/components/prisma-schema) | ORM schema format used in examples | [Docs](https://www.prisma.io/docs) |
| [dbdiagram.io](https://dbdiagram.io/) | Visual ERD from your schema | [dbdiagram.io](https://dbdiagram.io/) |
| [Bruno](https://www.usebruno.com/) | API client for testing your endpoints | [usebruno.com](https://www.usebruno.com/) |
| [Zod](https://zod.dev/) | TypeScript-first schema validation | [zod.dev](https://zod.dev/) |

### Reference Reading
- [User Stories Applied by Mike Cohn](https://www.mountaingoatsoftware.com/books/user-stories-applied) — The definitive guide to user stories
- [RESTful API Design Best Practices](https://restfulapi.net/) — Consistent API contracts
- [BDD with Gherkin](https://cucumber.io/docs/gherkin/reference/) — A more formal approach to acceptance criteria

---

## Navigation

**← [Module 03: Design System](../03-design-system/README.md)**  
**Next → [Module 05: Plan → Test → Implement → Validate](../05-plan-implement-validate/README.md)**
