# Module 07 — Agent Skills: Portable, Reusable Workflows 🤖

> "A skill is a spec for the agent's behavior, not just your product's behavior."

---

## What Is an Agent Skill?

So far, specs have described *what to build*. Agent skills describe *how to work*.

An agent skill is a reusable prompt template that encodes a workflow — a sequence of steps the agent follows for a repeating task. Skills are portable: they work in any agent, any IDE, any project that uses compatible tools.

**Examples of agent skills:**
- "Run the full PTIV cycle for a feature"
- "Write a complete feature spec from a user story"
- "Reverse-spec a legacy function" (you used this in Module 05)
- "Debug a failing test: read it, read the implementation, find the gap"
- "Security review: check this diff for OWASP top 10 issues"
- "API contract audit: does this route match its spec?"

---

## Why Skills Beat One-Off Prompts

| One-Off Prompt | Agent Skill |
|----------------|-------------|
| Rewritten every time | Written once, reused forever |
| Inconsistent quality | Consistent process every time |
| Lives in your head | Shareable with the whole team |
| Works in one agent | Portable across Claude, Copilot, Cursor |
| Degrades over time | Versioned and improved over time |

If you find yourself writing the same type of prompt more than twice, it should be a skill. Think of it like a coach who runs the same drills every preseason — eventually you write down the drill card so any coach on your staff can run it.

---

## Anatomy of an Agent Skill

```markdown
# Skill: [Name]

## Trigger
When should someone use this skill?
"Use this when..."

## Inputs
What does the agent need before running this skill?

## Steps
The exact sequence the agent follows. Numbered, precise.

## Stop Points
Where the agent pauses and waits for human input.

## Output
What does the agent produce? What format?

## Example Usage
The exact prompt that invokes this skill.

## Variations
Optional modes for different contexts.
```

---

## PlayBook Skills Library 🏈

Over the course of building PlayBook, you've accumulated these reusable skills. They are available as ready-to-use files in the [`skills/`](../skills/) directory — see [`skills/README.md`](../skills/README.md) for how to run them.

The inline versions below show the core structure. The full files include stop points, error handling, and variations.

---

### Skill 1: Feature Spec Writer

```markdown
# Skill: Feature Spec Writer

## Trigger
Use this at the start of any new feature — before any implementation.

## Inputs
- Feature name and one-sentence description
- Access to CONSTITUTION.md

## Steps
1. Read CONSTITUTION.md completely
2. Ask the user 8–10 clarifying questions:
   - Who uses this feature and when?
   - What are the key UI interactions?
   - What data is created, read, updated, or deleted?
   - What API endpoints does this need?
   - What can go wrong? (validation, permissions, network)
   - What does "done" look like?
3. Wait for answers to ALL questions before writing
4. Draft a complete feature spec with all seven sections:
   Summary, User Stories, Data Model, API Contract,
   UI Behavior, Edge Cases, Acceptance Criteria
5. Tag each acceptance criterion [AUTO] or [MANUAL]
6. Ask: "Does this spec capture everything you intended?
   What's missing or wrong?"
7. Revise based on feedback
8. Save to specs/[feature-name].md

## Output
A complete feature spec ready for PTIV implementation.

## Example Usage
"Run the Feature Spec Writer skill for an 'Edit Drill' feature.
I want coaches to be able to update a drill's title, type, and assignee
after it's been created."
```

---

### Skill 2: PTIV Cycle Runner

```markdown
# Skill: PTIV Cycle Runner

## Trigger
Use this to implement a fully specced feature end-to-end.

## Inputs
- Feature spec at specs/[feature].md (must be complete — all 7 sections)
- CONSTITUTION.md present

## Steps
1. Read CONSTITUTION.md and the feature spec
2. Confirm spec is complete (all 7 sections present, criteria tagged).
   If not, stop: "The spec is missing [section]. Complete it before running PTIV."
3. Produce implementation plan:
   - Files to create/modify with one-line descriptions
   - [AUTO] criteria that need tests
   - Edge cases requiring special handling
   - Any spec ambiguities
4. ← STOP. Show plan. Wait for approval.
5. Write failing Vitest tests for all [AUTO] criteria
6. ← STOP. Run tests. Confirm they all fail. Report results.
7. On confirmation: implement until all [AUTO] tests pass
8. Report all files changed (one-line each)
9. Validate all [MANUAL] criteria: PASS / FAIL / NEEDS_HUMAN
10. ← STOP. Report. Wait for instruction on any FAILs.
11. Fix failures one at a time, re-validating each
12. When all criteria are PASS or NEEDS_HUMAN:
    - Update spec to mark criteria verified
    - Append to FEATURE_LOG.md

## Output
Working implementation + passing tests + validation report + updated spec.

## Example Usage
"Run the PTIV Cycle Runner for specs/add-drill.md"
```

---

### Skill 3: Reverse Spec (Legacy)

```markdown
# Skill: Reverse Spec

## Trigger
Use when you need to understand and document existing code before changing it.

## Inputs
- File path(s) to analyze
- Any context you know about the business rules

## Steps
1. Read specified file(s)
2. Produce behavioral spec:
   - Summary: what this code does
   - Inputs and outputs (types, constraints)
   - Business rules (numbered — be exhaustive)
   - Side effects (DB, events, emails, external APIs)
   - Error handling
   - Unknowns/assumptions (flag anything unclear)
3. Ask: "Are there business rules or context I missed
   that aren't visible in the code?"
4. Incorporate answers into spec
5. Add "Modernization Targets" section:
   - KEEP (working, intentional behavior)
   - IMPROVE (tech debt, missing cases to add)
   - REMOVE (dead code, deprecated patterns)
6. Save to specs/legacy/[module-name].md

## Output
Complete behavioral spec + modernization targets for existing code.

## Example Usage
"Run the Reverse Spec skill on legacy/services/roster-service.js"
```

---

### Skill 4: API Contract Audit

```markdown
# Skill: API Contract Audit

## Trigger
Use before merging any PR that modifies API routes, to verify the
implementation matches its spec.

## Inputs
- Feature spec file(s) with API Contract sections
- The implemented API route file(s)

## Steps
1. Read all relevant feature spec API Contract sections
2. Read all relevant route handler implementations
3. For each endpoint in the spec, check the implementation:
   - HTTP method matches
   - URL pattern matches
   - Auth requirement enforced
   - Request body validation matches spec
   - Response shape matches spec (field names, types)
   - All documented error codes implemented
   - Error response shape follows constitution format
4. Produce a report:
   - MATCH: implementation matches spec
   - DRIFT: implementation differs from spec (describe the gap)
   - MISSING: spec endpoint not implemented
5. For each DRIFT or MISSING: state which file needs updating —
   the spec or the implementation — and why

## Output
Contract audit report. Any DRIFTs should be resolved before merging.

## Example Usage
"Run the API Contract Audit skill on specs/add-drill.md
and app/api/v1/seasons/[seasonId]/drills/route.ts"
```

---

### Skill 5: Security Review

```markdown
# Skill: Security Review

## Trigger
Use before merging any PR that touches auth, data access, forms,
or API endpoints.

## Inputs
- List of changed files or a git diff

## Steps
1. Read all changed files
2. Check each change against:
   - Input validation: all user input validated server-side?
   - Auth checks: protected routes/actions checking permissions?
   - Authorization: not just "logged in" but "has permission for this resource"?
   - SQL injection: any raw queries with user input?
   - XSS: any dangerouslySetInnerHTML or raw HTML injection?
   - Mass assignment: are API endpoints only accepting expected fields?
   - Data exposure: do API responses leak sensitive fields?
   - Rate limiting: do sensitive endpoints (login, invite) have rate limits?
3. Produce a report:
   - PASS: no issues found
   - WARN: potential issue, worth a second look
   - FAIL: clear vulnerability — do not merge
4. For each WARN or FAIL: explain the risk and suggest the fix

## Output
Security report with severity ratings and suggested fixes.

## Example Usage
"Run the Security Review skill on the changes in
app/api/v1/roster/ and lib/auth.ts"
```

---

## Building Your Own Skills

**Identify candidates:** What tasks do you repeat? What prompts do you rewrite? What multi-step processes trip you up consistently?

Common skill candidates:
- Database migration review (will this migration break prod?)
- Component refactor (extract shared component per constitution conventions)
- Performance review (catch N+1 queries, large bundle additions)
- Accessibility audit (ARIA labels, keyboard nav, color contrast)
- Test coverage gap analysis (what behaviors aren't tested yet?)
- Onboarding review (is this PR understandable to a new team member?)

**Write the skill from a workflow you already follow manually.** Write down the steps you take. Turn those steps into the "Steps" section of a skill file. If you can't write down the steps, you don't have a workflow yet — you have a vibe.

**Test and refine.** Run the skill 3 times. What does the agent get wrong? What steps need more precision? What stop points are missing? Refine between runs.

---

## Skills Are Not One-Size-Fits-All

Skills should have **variation points** — places where you customize for context:

```markdown
## Variations

### Quick Mode (small features only)
If the feature is estimated at under 50 lines, skip the formal plan and
go directly to failing tests. Only pause if you hit a spec ambiguity.

### Team Review Mode
After PTIV validation, format the output as a PR description:
- What was implemented
- Which tests were added
- What requires manual verification
- Any spec updates made during implementation
```

---

## The Skills Manifesto

Skills represent the organizational knowledge of how to work with AI agents. They are:

- **Institutional memory:** The senior engineer's process, encoded and shareable
- **Quality gates:** Skills enforce standards without anyone having to remember them
- **Onboarding tools:** New team members use skills to ramp up faster than they could alone
- **Agent-agnostic:** A skill written for Claude works with Copilot with minor adjustments

When you leave a company, your code stays. But your prompts die with your departure. Skills change that.

---

## Exercises

### Exercise 6.1 — Build a Skill

Write a complete agent skill for one of the following using `../templates/agent-skill.md`:

**Option A:** "Stale Spec Detector" — Given a feature spec and the code that implements it, identify where the implementation has drifted from the spec.

**Option B:** "Test Coverage Gap Finder" — Given a feature spec and its test file, identify [AUTO] criteria that don't have corresponding tests.

**Option C:** "Constitution Consistency Check" — Given CONSTITUTION.md and a set of recently changed files, identify any code that violates the constitution's conventions.

---

### Exercise 6.2 — Run Your Skill

Run the skill you wrote in 6.1 on a real codebase (yours, a public repo, or the PlayBook capstone). Did the agent follow the steps? Where did it deviate? Revise the skill to prevent those deviations.

---

### Exercise 6.3 — Skill Composition

Chain two skills together: first run "Feature Spec Writer" for a new feature, then run "PTIV Cycle Runner" on the resulting spec.

What handoffs between skills need to be explicit? (e.g., "PTIV Cycle Runner" assumes the spec has all 7 sections — what happens if Spec Writer produces an incomplete spec?)

Revise the Spec Writer skill you created in Exercise 6.1 by adding a final validation step that checks spec completeness (all 7 sections present, all criteria tagged) before saving the output. Then try the chain again.

---

### Exercise 6.4 — The Skills Library

Design a skills library for a team of 4 developers. What are the 6 most valuable skills to standardize? For each, write:
- The skill name
- The trigger condition (one sentence)
- The top 3 steps

Which skills would reduce the most inconsistency across team members? Which would save the most time per week?

---

## Key Takeaways

- Skills are reusable workflows, not just reusable prompts
- Any process you repeat more than twice should be a skill
- Skills encode "how to work" knowledge, not just "what to build"
- Skills make teams consistent and agents replaceable
- Skills compound over time — the library grows; the team gets faster
- When you leave, your skills outlast you

---

## 📚 Resources & Setup

### Agent Customization Docs
| Agent | Custom Instructions | Link |
|-------|---------------------|------|
| Claude Code | CLAUDE.md, slash commands | [Memory & Skills](https://docs.anthropic.com/en/docs/claude-code/memory) |
| GitHub Copilot | Custom instructions | [Copilot Custom Instructions](https://docs.github.com/en/copilot/customizing-copilot/adding-custom-instructions-for-github-copilot) |
| Cursor | `.cursorrules` | [Cursor Rules](https://docs.cursor.so/context/rules-for-ai) |
| JetBrains AI | Prompt files | [JetBrains AI Docs](https://www.jetbrains.com/help/idea/ai-assistant.html) |

### Reference Reading
- [Anthropic Prompt Engineering Guide](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview) — How to write prompts that produce consistent, high-quality output
- [The Pragmatic Programmer](https://pragprog.com/titles/tpp20/the-pragmatic-programmer-20th-anniversary-edition/) — DRY principle applied to prompts and workflows
- [Building a Second Brain by Tiago Forte](https://www.buildingasecondbrain.com/) — Systematizing knowledge; skills are your second brain for agent workflows

---

## Navigation

**← [Module 06: Legacy Modernization](../06-legacy-modernization/README.md)**  
**Next → [Module 08: Capstone Project](../08-capstone/README.md)**
