# Module 06 — Legacy Modernization with SDD 🏚️

> "Old code without specs is an archeological dig. SDD gives you the map."

> **Language note:** This module's examples use JavaScript/Node.js. The concepts apply to any language — Python, Go, Ruby, Java. Adapt the examples to your stack. The spec structure is identical regardless of language.

---

## The Legacy Problem

Most real-world work isn't greenfield — it's existing systems, written by past teams, with tribal knowledge locked in people's heads (or worse, in Confluence pages nobody updates).

"Vibe modernization" is: *"Here's our old Express app for managing the rec league — rewrite it in Next.js."*

The agent rewrites it. It misses the business rule about how coaches can only edit drills in their own seasons. It drops the edge case that auto-promotes an assistant coach when the head coach leaves the team. It changes the API shape and breaks the mobile app three teams are using. You spend 2 weeks debugging what should have been a 2-day migration.

**Spec-driven modernization** inverts this: you spec the *existing behavior* before changing anything, then use that spec to guide the rewrite. Same outcome, a fraction of the rework.

---

## The Reverse-Spec Process

Instead of writing specs for what you *want* to build, you write specs for what *already exists*. Then you modernize against the spec.

**Step 1: Behavior Extraction**
Ask the agent to read the existing code and produce a spec of its actual behavior.

**Step 2: Spec Review**
Review the extracted spec. Add the business context the code doesn't show (why things work the way they do).

**Step 3: Gap Analysis**
What's broken, missing, or tech-debt-heavy in the existing system? Add a "Modernization Targets" section.

**Step 4: Modernize Against the Spec**
Run the PTIV cycle using the extracted spec as ground truth. (See [Module 05 — Plan → Test → Implement → Validate](../05-plan-implement-validate/README.md) for the full PTIV framework.)

---

## The Reverse-Spec Prompt

```
Read the following code file(s): [paths]

Produce a behavioral spec for this module:
1. What does it do? (summary, one paragraph)
2. What are the inputs and outputs? (types, constraints)
3. What business rules does it enforce? (numbered list — be exhaustive)
4. What edge cases does it handle?
5. What side effects does it have? (DB writes, emails, events, external API calls)
6. What does it assume about the caller?
7. What is NOT handled that a caller might expect?

Do not suggest improvements yet. Just document what exists.
```

---

## Scenario: PlayBook — Modernizing a Legacy Roster Service 🏈

**Context:** PlayBook inherited a legacy roster management module from an old Express + MongoDB codebase. You need to migrate it to the new Prisma + PostgreSQL stack.

---

### Step 1: Extract the Spec

**Legacy code (simplified):**

```javascript
// legacy/roster-service.js
async function addPlayerToTeam(teamId, playerData, requestingUserId) {
  const team = await Team.findById(teamId);
  if (!team) throw new Error('Team not found');

  // Only head coaches can add players
  const requestor = team.coaches.find(c => c.userId === requestingUserId);
  if (!requestor || requestor.role !== 'head_coach') {
    throw new Error('Unauthorized');
  }

  // Cap roster at 25 players
  const currentRoster = await Player.find({ teamId, active: true });
  if (currentRoster.length >= 25) {
    throw new Error('Roster full');
  }

  // If player already exists (same email), reactivate rather than duplicate
  const existing = await Player.findOne({
    teamId,
    email: playerData.email.toLowerCase()
  });
  if (existing) {
    existing.active = true;
    existing.jerseyNumber = playerData.jerseyNumber || existing.jerseyNumber;
    await existing.save();
    return existing;
  }

  const player = new Player({
    teamId,
    name: playerData.name.trim(),
    email: playerData.email.toLowerCase(),
    jerseyNumber: playerData.jerseyNumber || null,
    position: playerData.position || null,
    active: true,
    joinedAt: new Date(),
  });

  await player.save();

  // Notify the player via email (fire and forget)
  emailService.send({
    to: player.email,
    template: 'player-welcome',
    data: { teamName: team.name, coachName: requestor.name }
  }).catch(err => console.error('Welcome email failed:', err));

  return player;
}
```

**Reverse-spec prompt output:**

```markdown
# Behavioral Spec: addPlayerToTeam (Legacy)

## Summary
Adds a player to a team's roster, with deduplication logic and
a fire-and-forget welcome email. Only head coaches can invoke it.

## Inputs
- teamId: string — must reference an existing team
- playerData.name: string — trimmed before storage
- playerData.email: string — lowercased before storage; used for dedup
- playerData.jerseyNumber: number | null — optional
- playerData.position: string | null — optional
- requestingUserId: string — the acting user; must be a head coach on this team

## Business Rules
1. Only users with role 'head_coach' on the team can add players
   (assistant coaches CANNOT add players — notable restriction)
2. Roster is capped at 25 active players
3. If a player with the same email already exists on this team (even if inactive):
   — Reactivate them (set active: true)
   — Update their jersey number if a new one is provided
   — Do NOT create a duplicate record
4. Player email is always stored lowercase
5. Player name is always stored trimmed

## Side Effects
- Creates or reactivates a Player record in MongoDB
- Sends a welcome email via emailService (fire-and-forget, failures swallowed)

## Error Cases
- Team not found → throws 'Team not found'
- Requestor not a head coach → throws 'Unauthorized'
- Roster at 25 active players → throws 'Roster full'

## Unknowns / Assumptions
- What does 'reactivate' mean for the player's drills/assignments?
  (not handled here — unknown)
- Is emailService.send async? Failures are swallowed with console.error
- The 25-player cap: is this configurable per team or global?
- Can assistant coaches ever add players? (Current code says no)
```

---

### Step 2: Annotate With Business Context

Add what only the team knows:

```markdown
## Business Context (added by team, 2024-09-10)

**Head coach only rule:** INTENTIONAL. League rules require only the registered
head coach to modify the official roster. Assistant coaches can manage drills
but not roster composition. Keep this restriction in the new system.

**25-player cap:** Configurable per league, but the current codebase has it
hardcoded. The new system should make this a field on Team (defaulting to 25).
The legacy behavior (hard 25 limit) must be preserved for existing teams.

**Reactivation behavior:** When a player is reactivated, their previous drill
assignments should remain (just re-associated). This is undocumented but
confirmed by the team — it's intentional.

**Welcome email:** Currently fire-and-forget. In the new system, replace with
a BullMQ job so failures are retried and visible in logs. The email content
and trigger condition stay the same.

**Assistant coaches:** Can add players in the UI mockups for v2 — but NOT in v1.
The new spec must preserve the head-coach-only restriction for MVP.
```

---

### Step 3: Gap Analysis

```markdown
## Modernization Targets

KEEP (behavior must be preserved exactly):
- Head coach only restriction
- 25-player cap (now configurable via team.rosterLimit, default 25)
- Email deduplication + reactivation logic
- Name trim / email lowercase normalization
- Previous drill assignments survive reactivation

IMPROVE (fix tech debt or enhance):
- Replace emailService fire-and-forget with BullMQ job queue
- Replace MongoDB _id with cuid() for consistency with new stack
- Add explicit validation errors (currently throws generic Error strings)
- Make roster cap configurable per team

REMOVE (don't carry forward):
- MongoDB-specific patterns (findById, .save())
- console.error for email failures (replace with job queue logging)
```

---

### Step 4: Modernize Against the Spec

Now run a PTIV cycle with the extracted spec as ground truth:

```
Read specs/legacy/roster-service.md and CONSTITUTION.md.

Modernize the addPlayerToTeam function for the new Prisma/PostgreSQL stack.
The spec is the source of truth — preserve ALL behavior in the KEEP section.
Implement improvements listed in IMPROVE. Remove items listed in REMOVE.

Write failing tests first ([AUTO] criteria from the spec).
Then implement until tests pass.
Produce an implementation plan first — no code yet.
```

The agent can't miss the reactivation logic or the head-coach restriction — they're in the spec. The 25-player cap is in there. The email dedup is in there. Everything that was tribal knowledge is now documented and testable.

---

## Special Techniques for Legacy Code

### Technique 1: The Behavior Inventory

For large legacy systems, start with an inventory before reverse-speccing individual functions:

```
Read the files in /legacy/services/.
List every exported function: module name, function name, one-sentence description.
Do not read implementations yet — just function signatures and JSDoc if present.
```

Prioritize: reverse-spec the high-traffic, high-risk modules first. Start where a bug would hurt most.

---

### Technique 2: Test-First Reverse-Spec

If the legacy code has tests, reverse-spec the tests too:

```
Read legacy/tests/roster-service.test.js.
What business behaviors are verified by these tests?
Add them to the behavioral spec as "Verified Behaviors."
```

Tests often contain business rules that aren't visible in the implementation itself.

---

### Technique 3: The Freeze Commit

Before any modernization, commit the legacy code with a clear message:

```
git add legacy/
git commit -m "chore: freeze legacy roster service before SDD modernization

All changes from this commit forward are guided by
specs/legacy/roster-service.md. See MODERNIZATION.md for plan."
```

This creates a clean comparison point. You can always `git diff` against it.

---

### Technique 4: Parallel Validation

During modernization, run old and new implementations side-by-side in tests:

```
Write a test suite that runs the same inputs through both the legacy
addPlayerToTeam and the new Prisma implementation.
Assert that outputs and side effects are identical for all cases in the spec.
```

Behavioral parity is your migration success criterion.

---

## Exercises

### Exercise 5.1 — Reverse-Spec This Function

Write a complete behavioral spec for this legacy authentication function:

```javascript
async function loginUser(email, password, req) {
  const user = await db.query(
    'SELECT * FROM users WHERE email = ? AND deleted_at IS NULL',
    [email.toLowerCase()]
  );

  if (!user) return { success: false, error: 'Invalid credentials' };

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    await db.query(
      'UPDATE users SET failed_logins = failed_logins + 1 WHERE id = ?',
      [user.id]
    );
    if (user.failed_logins >= 4) {
      await db.query(
        'UPDATE users SET locked_at = NOW() WHERE id = ?',
        [user.id]
      );
    }
    return { success: false, error: 'Invalid credentials' };
  }

  await db.query(
    'UPDATE users SET failed_logins = 0, last_login = NOW() WHERE id = ?',
    [user.id]
  );

  req.session.userId = user.id;
  req.session.role = user.role;

  return { success: true, user: { id: user.id, email: user.email, role: user.role } };
}
```

Your spec must cover: summary, inputs/outputs, business rules (count them all), side effects, error cases.

---

### Exercise 5.2 — Business Context Gap

The reverse-spec for `loginUser` above is missing business context. Write 3 questions you'd ask the team to fill in:
1. What happens to a locked account? How and when does it get unlocked?
2. ?
3. ?

Then write plausible answers and annotate the spec with them.

---

### Exercise 5.3 — Modernization Target List

Given your reverse-spec for `loginUser`, write a modernization targets document for migrating it to the PlayBook stack (Next.js + Prisma + Clerk). Identify what to KEEP, IMPROVE, and REMOVE.

---

### Exercise 5.4 — The Undocumented Rule

> **New term:** A *soft delete* marks a record as deleted but keeps it in the database (recoverable). A *hard delete* removes it permanently. When reverse-speccing, always check which one the code actually does — it's a critical business rule.

Go back to the reverse-spec you wrote in Exercise 5.1. Look at the lockout logic carefully.

There is a subtle off-by-one error hidden in the code. Did you catch it in your spec?

If you did: verify that your spec documents the *actual* behavior (not the *intended* behavior). What question would you ask the team to confirm whether this is intentional or a bug?

If you didn't: find it now. Re-read the `failed_logins` increment and the lock check. Trace through what happens on attempts 1, 2, 3, 4, and 5. Then update your spec to reflect the real behavior — and write the question you'd ask the team.

> The ability to spot what code *actually does* vs. what it *seems to do* is the core skill of legacy reverse-speccing. The spec must document the truth, not the ideal.

---

## Key Takeaways

- Reverse-spec before rewriting — understand before changing
- Business rules live in code, tests, AND people's heads — capture all three
- A modernization target list separates "preserve this" from "fix this"
- Parallel validation confirms behavioral parity after migration
- The freeze commit is your safety net
- Legacy work is where SDD pays off the most — because there's no spec at all to start with

---

## 📚 Resources & Setup

### Tools for Legacy Analysis
| Tool | Use | Link |
|------|-----|------|
| [CodeSee](https://www.codesee.io/) | Visualize legacy codebase structure | [codesee.io](https://www.codesee.io/) |
| [SonarQube](https://www.sonarsource.com/products/sonarqube/) | Static analysis + tech debt | [sonarsource.com](https://www.sonarsource.com/) |
| [git blame](https://git-scm.com/docs/git-blame) | Who wrote what and when | Built into git |
| [Sourcegraph](https://sourcegraph.com/) | Code search across large codebases | [sourcegraph.com](https://sourcegraph.com/) |

### Reference Reading
- [Working Effectively with Legacy Code by Michael Feathers](https://www.amazon.com/Working-Effectively-Legacy-Michael-Feathers/dp/0131177052) — The definitive guide; this module complements it perfectly
- [Strangler Fig Application](https://martinfowler.com/bliki/StranglerFigApplication.html) — Migrate without big-bang rewrites
- [Refactoring by Martin Fowler](https://martinfowler.com/books/refactoring.html) — Incremental improvement with safety nets

---

## Navigation

**← [Module 05: Plan → Test → Implement → Validate](../05-plan-implement-validate/README.md)**  
**Next → [Module 07: Agent Skills](../07-agent-skills/README.md)**
