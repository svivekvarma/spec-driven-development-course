# Module 05 — Plan → Test → Implement → Validate 🔄

> "The agent is your hands. You are the architect. The spec is the blueprint. The PTIV cycle is how you build."

---

## The Core Loop of Spec-Driven Development

Every feature follows the same four steps:

```
PLAN → TEST → IMPLEMENT → VALIDATE
  ↑                            |
  └────────────────────────────┘
         (repeat per feature)
```

You saw this briefly in Module 00. This module goes deep on each phase and shows you how they work together on a real PlayBook feature.

**Why four steps instead of three?**

Traditional TDD says: write tests first, then code. SDD says: write a spec first, then everything else. When you combine them — spec → tests → code → validate — you get the best of both worlds:

- The spec defines what to test (no guessing)
- Failing tests constrain the implementation (no drift)
- Validation closes the loop against criteria you wrote before any code existed

The agent participates in every phase. But *you* set the criteria.

---

## Phase 1: PLAN

Before the agent writes a single line of code, it must produce a written plan.

**Why plan first?**
- Catches misunderstandings before they're baked in
- Forces the agent to reason about the full scope
- Gives you a chance to redirect cheaply — words are easier to change than code
- Surfaces spec ambiguities before they become bugs

**The Planning Prompt:**

```
Read CONSTITUTION.md and specs/[feature].md.

Before writing any code or tests, produce a detailed implementation plan:
1. List every file you will create or modify
2. For each file, describe the change in 1–2 sentences
3. List which acceptance criteria are tagged [AUTO] — these get tests first
4. Identify edge cases in the spec that need special handling
5. Flag anything ambiguous or contradictory in the spec

Do not write code yet. Just the plan.
```

**Review the plan.** Does it match your mental model? Are there files it missed? Is it over-engineering something the spec says should be simple? Fix the plan in plain English before saying go.

---

## Phase 2: TEST (Write Failing Tests First)

Once the plan is approved, the agent writes tests for all `[AUTO]` acceptance criteria — *before any implementation exists*. These tests will fail. That's the point.

**The Test-Writing Prompt:**

```
Write Vitest tests for all [AUTO] acceptance criteria in specs/[feature].md.

For API routes: use supertest to test the actual route handlers.
For business logic functions: unit test them directly.

Tests should fail right now — we haven't implemented anything yet.
Group tests by the criterion they cover.
Save to tests/[feature].test.ts.
```

**What good tests look like for PlayBook's API:**

```typescript
// From spec: POST /api/v1/seasons/:seasonId/drills
// [AUTO] POST returns 201 with valid body
// [AUTO] POST returns 400 when title is missing
// [AUTO] POST returns 401 with no auth header
// [AUTO] POST returns 403 when user is a player, not a coach

describe('POST /api/v1/seasons/:seasonId/drills', () => {
  it('creates a drill and returns 201 when authenticated coach sends valid body', async () => {
    const res = await request(app)
      .post(`/api/v1/seasons/${testSeasonId}/drills`)
      .set('Authorization', `Bearer ${coachToken}`)
      .send({ title: 'Box Drills', type: 'CONDITIONING', durationMin: 30 })
    expect(res.status).toBe(201)
    expect(res.body.data).toMatchObject({ title: 'Box Drills', type: 'CONDITIONING' })
  })

  it('returns 400 when title is missing', async () => {
    const res = await request(app)
      .post(`/api/v1/seasons/${testSeasonId}/drills`)
      .set('Authorization', `Bearer ${coachToken}`)
      .send({ type: 'CONDITIONING' })
    expect(res.status).toBe(400)
    expect(res.body.code).toBe('VALIDATION_ERROR')
    expect(res.body.fields.title).toBeDefined()
  })

  it('returns 401 when no auth header provided', async () => {
    const res = await request(app)
      .post(`/api/v1/seasons/${testSeasonId}/drills`)
      .send({ title: 'Box Drills', type: 'CONDITIONING' })
    expect(res.status).toBe(401)
  })

  it('returns 403 when authenticated user is a player, not a coach', async () => {
    const res = await request(app)
      .post(`/api/v1/seasons/${testSeasonId}/drills`)
      .set('Authorization', `Bearer ${playerToken}`)
      .send({ title: 'Box Drills', type: 'CONDITIONING' })
    expect(res.status).toBe(403)
  })
})
```

**Run the tests.** They should all fail. If any pass before implementation, the spec is probably wrong or the test is checking something trivial.

---

## Phase 3: IMPLEMENT

With failing tests in place, implementation begins. The goal: make every `[AUTO]` test pass.

**Key rules:**

**1. One feature at a time.** Never implement two features in one session. The spec is per-feature; so is the implementation.

**2. Make tests pass, not just "write the code."** The agent's job is to make the failing tests green. Not to write what it thinks is right — to satisfy the spec as expressed in the tests.

**3. If a test is wrong, fix the test — don't work around it.** Tests should reflect the spec. If a test fails and the spec says it should pass, either the test is wrong or the implementation is. Figure out which before moving on.

**4. After implementation, ask for a diff summary:**

```
List all files you created or modified and describe each change in one sentence.
```

---

## Phase 4: VALIDATE

Tests passing ≠ feature done. Tests cover `[AUTO]` criteria. You still need to check `[MANUAL]` criteria.

**The Validation Prompt:**

```
All [AUTO] tests are passing. Now validate the [MANUAL] acceptance criteria
from specs/[feature].md.

For each [MANUAL] criterion, describe what you'd check and whether it's
something you can verify programmatically or whether it requires human testing.
Mark each: PASS, FAIL, or NEEDS_HUMAN.
```

Then you — the human — open the browser and work through the NEEDS_HUMAN checklist. These are the things only eyes and hands can check: visual appearance, keyboard flow, screen reader behavior, animation feel.

**Fix failures:**

```
Fix the following failed criteria: [list them]
Re-validate after each fix.
```

Update the spec to resolve any ambiguities that surfaced during validation.

---

## Scenario: PlayBook — Full PTIV Cycle for Drill Status Update 🏈

### Feature: Click to cycle a drill's status (Planned → Active → Done → Planned)

---

**PLAN phase prompt:**

```
Read CONSTITUTION.md and specs/drill-status-update.md.
Produce a detailed implementation plan. No code yet.
```

**Agent plan output:**

```
Implementation Plan: Drill Status Update

Files to create:
- tests/drill-status-update.test.ts
  → Tests for PATCH /api/v1/drills/:id/status (all [AUTO] criteria)

Files to modify:
- app/api/v1/drills/[id]/status/route.ts (new)
  → PATCH handler: validates status transition, calls dbUpdateDrillStatus
- lib/db/drills.ts
  → Add dbUpdateDrillStatus(drillId, status, userId) function
- components/ui/drill-status-badge.tsx (new)
  → Clickable badge cycling PLANNED→ACTIVE→DONE→PLANNED
  → Accepts onStatusChange callback for optimistic update
- app/(dashboard)/seasons/[seasonId]/drills/page.tsx (modify)
  → Wire DrillStatusBadge with Server Action for optimistic update

[AUTO] criteria requiring tests:
  - PATCH returns 200 with updated drill on valid transition
  - PATCH returns 400 on invalid status value
  - PATCH returns 401 with no auth
  - PATCH returns 403 if user is a player
  - PATCH returns 404 if drill not found

Edge cases from spec:
  - Optimistic update: show new status immediately, revert on server error
  - Only coaches can change status — players see static badge

Ambiguity flagged:
  - Spec says "cycle status" but doesn't define behavior if status update
    fails mid-animation. Assumption: revert badge to previous status + show
    error toast. Please confirm.

Complexity: fits within spec's 100-line budget per component.
```

**Your review:** Looks good. Clarify the ambiguity: "Confirmed — revert and toast on failure." Then: "Go ahead with writing the tests first."

---

**TEST phase:**

Agent writes `tests/drill-status-update.test.ts` with 5 failing tests covering all `[AUTO]` criteria.

You run `npx vitest` — all 5 fail. ✅ (Expected)

---

**IMPLEMENT phase:**

Agent implements PATCH route, db helper, and DrillStatusBadge component.

You run `npx vitest` again — all 5 pass. ✅

Agent reports:
```
Files created/modified:
- route.ts — PATCH handler for drill status
- drills.ts — added dbUpdateDrillStatus
- drill-status-badge.tsx — clickable badge with optimistic update
- page.tsx — wired DrillStatusBadge with Server Action

All tests passing. Constitution conventions followed throughout.
```

---

**VALIDATE phase prompt:**

```
Validate the [MANUAL] acceptance criteria from specs/drill-status-update.md.
```

**Agent validation report:**

```
NEEDS_HUMAN — Badge click cycles status in correct order (visual check)
NEEDS_HUMAN — Status badge colors correct (PLANNED=gray, ACTIVE=blue, DONE=green)
NEEDS_HUMAN — Optimistic update shown immediately before server responds
NEEDS_HUMAN — Error toast + badge revert on server error
NEEDS_HUMAN — Players see static badge (no click handler)
NEEDS_HUMAN — Keyboard accessible — badge focusable via Tab key
FAIL        — Screen reader: badge has no aria-label describing current status
```

**Your response:**

```
Fix the accessibility failure (missing aria-label).
Re-validate that criterion only.
```

After fix and re-validation, mark acceptance criteria as verified in the spec. PTIV cycle complete. 🏆

---

## PTIV Tips

### Tip 1: Tests are Spec Documentation
A well-named test is as clear as a spec criterion. `returns 403 when user is a player` is readable by anyone. Your test suite IS your spec in executable form.

### Tip 2: Never Skip the Plan Phase
The plan phase catches misunderstandings before they're in code. 2 minutes of planning prevents 45 minutes of rework. This rule is non-negotiable.

### Tip 3: Failing Tests First is Non-Negotiable
If you let the agent write tests after implementation, it writes tests that match the implementation — not the spec. That's backwards. Fail first, then implement.

### Tip 4: Validate Immediately
Don't batch features and validate later. Validate each feature before starting the next. Bugs caught at feature-close are 10x cheaper than bugs caught 3 features later.

### Tip 5: Update the Spec After Validation
Any ambiguity that surfaced during validation (like the animation failure behavior in the scenario above) goes back into the spec. Future agents and future teammates read the spec.

### Tip 6: Keep a Feature Log

```markdown
## FEATURE_LOG.md

### 2024-09-08 — Drill Status Update
- Spec: specs/drill-status-update.md
- Tests: tests/drill-status-update.test.ts (5 tests, all passing)
- Manual: PASS — keyboard accessible, optimistic update, coach/player distinction
- Fix applied: added aria-label to DrillStatusBadge (not in original spec — updated spec)
```

---

## Exercises

### Exercise 4.1 — Write a Full PTIV Cycle

Pick a feature (use one from your constitution exercise or the PlayBook features listed in Module 07). Write:

1. The feature spec with `[AUTO]` / `[MANUAL]` tagged criteria
2. The planning prompt you'd give the agent
3. A mock "agent plan" — what would a good plan look like?
4. Three Vitest test descriptions for `[AUTO]` criteria
5. A mock validation report with at least one FAIL

---

### Exercise 4.2 — Plan Review Practice

Here's an agent plan for a "Player Profile" feature. Find every problem:

```
I'll implement the player profile page:
- Create ProfilePage component
- Add route at /players/[id]
- Fetch player data and display it
- Add edit button
```

Problems to identify:
- What data is fetched? From where? Which Prisma query?
- Which fields are displayed?
- What does the edit button do? Where does it go?
- What are the edge cases (player not found? wrong team?)?
- Which files are created vs. modified?
- Are there [AUTO] test criteria? Where are the tests?
- Does this align with the constitution's data fetching pattern?

Rewrite this plan properly.

---

### Exercise 4.3 — Validation Report Translation

Write a validation report for this acceptance criteria list (include at least 2 FAILs and 2 NEEDS_HUMAN):

```
Acceptance Criteria — Drill Search Feature:
- [AUTO] GET /api/v1/drills?q=box returns matching drills
- [AUTO] GET returns 401 with no auth
- [MANUAL] Search input visible in season header
- [MANUAL] Results appear as coach types (debounced 300ms)
- [MANUAL] Results show drill title, type badge, assigned player
- [MANUAL] Clicking result navigates to drill detail
- [MANUAL] Empty results state: "No drills match — try a different search 🏈"
- [MANUAL] Search clears on Escape key
```

> **Hint:** To generate realistic FAILs, think about edge cases: What if the search query has special characters? What if the debounce fires after the component unmounts? What if the results container isn't in the page's tab order?

---

### Exercise 4.4 — The Replanning Moment

Halfway through implementing "team invitations," the agent tells you:

> "Clerk's free tier doesn't support custom invitation emails. I could use Resend for email or generate a shareable invite link instead."

Using PTIV principles, write:
1. What clarifying questions you'd ask the agent
2. How you'd update the spec and/or constitution
3. The revised plan you'd approve
4. Which `[AUTO]` tests need to be updated to reflect the change

---

## The Full PTIV Prompt Sequence

Save this. Use it for every feature:

```
# Step 1: Plan
Read CONSTITUTION.md and specs/FEATURE.md.
Produce an implementation plan (files, changes, [AUTO] test list, edge cases, ambiguities).
No code yet.

# Step 2: Approve Plan
[Review plan. Clarify any ambiguities. Then:]
Plan approved. Write the failing tests for all [AUTO] criteria first.

# Step 3: Run Tests (should fail)
[Run: npx vitest tests/FEATURE.test.ts]
[Confirm all tests fail before continuing]

# Step 4: Implement
Make all [AUTO] tests pass. Follow the constitution throughout.

# Step 5: Confirm Tests Pass
[Run: npx vitest tests/FEATURE.test.ts]
[Confirm all tests pass]

# Step 6: Diff Check
List all files created or modified with a one-sentence description each.

# Step 7: Validate [MANUAL] Criteria
For each [MANUAL] criterion: PASS, FAIL, or NEEDS_HUMAN.

# Step 8: Fix Failures
Fix failed criteria one at a time. Re-validate each after fixing.
```

Use `../templates/piv-checklist.md` to track your progress through each step for every feature.

---

## Key Takeaways

- Plan first — always. The 2-minute plan prevents the 45-minute rework
- Write failing tests before implementing — specs become executable contracts
- Tests should fail first; if they pass before implementation, something's wrong
- `[AUTO]` criteria → tests; `[MANUAL]` criteria → human checklist
- Validate feature-by-feature, not in batch
- The PTIV cycle is the engine of spec-driven development

---

## 📚 Resources & Setup

### Testing Tools
| Tool | Use | Link |
|------|-----|------|
| [Vitest](https://vitest.dev/) | Fast unit/integration testing for JS/TS | [vitest.dev](https://vitest.dev/) |
| [supertest](https://github.com/ladjs/supertest) | HTTP assertions for API routes | [GitHub](https://github.com/ladjs/supertest) |
| [Playwright](https://playwright.dev/) | End-to-end browser testing | [playwright.dev](https://playwright.dev/) |
| [Testing Library](https://testing-library.com/) | Component testing | [testing-library.com](https://testing-library.com/) |

### Reference Reading
- [Test-Driven Development by Kent Beck](https://www.amazon.com/Test-Driven-Development-Kent-Beck/dp/0321146530) — SDD and TDD together are unstoppable
- [Growing Object-Oriented Software, Guided by Tests](http://www.growing-object-oriented-software.com/) — Acceptance criteria → tests in practice
- [Specification by Example by Gojko Adzic](https://gojko.net/books/specification-by-example/) — Specs as living, executable documentation

---

## Navigation

**← [Module 04: Feature Specs](../04-feature-specs/README.md)**  
**Next → [Module 06: Legacy Modernization](../06-legacy-modernization/README.md)**
