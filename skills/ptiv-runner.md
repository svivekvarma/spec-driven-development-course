# Skill: PTIV Cycle Runner

> Version: 1.0 | Compatible with: Claude Code / Copilot / Cursor

---

## Trigger

Use this skill to implement a fully specced feature end-to-end — Plan, Test, Implement, Validate in a single guided workflow.

---

## Prerequisites

- [ ] Feature spec exists at `specs/[feature].md` with all 7 sections complete
- [ ] All acceptance criteria are tagged `[AUTO]` or `[MANUAL]`
- [ ] `CONSTITUTION.md` exists at the project root
- [ ] Test infrastructure is set up (Vitest, test helpers, setup file)
- [ ] No partial implementation of this feature exists yet

---

## Inputs

| Input | Required | Description |
|-------|----------|-------------|
| Spec file path | Yes | Path to the complete feature spec, e.g., `specs/add-drill.md` |
| Constitution | Yes | `CONSTITUTION.md` at the project root |
| Test helpers | No | Any existing test helper files (e.g., `tests/helpers/db.ts`) |

---

## Steps

1. **Read everything first**  
   Read `CONSTITUTION.md` and the feature spec completely. Do not begin planning until both are fully read.

2. **Validate the spec is complete ← STOP POINT**  
   Check that the spec has all 7 sections: Summary, User Stories, Data Model, API Contract, UI/UX Behavior, Edge Cases, Acceptance Criteria.  
   Check that every acceptance criterion is tagged `[AUTO]` or `[MANUAL]`.  
   
   If anything is missing:  
   > Stop: "The spec is missing [section / untagged criteria]. Complete it before running PTIV."  
   
   If complete, continue.

3. **Produce the implementation plan ← STOP POINT**  
   Output a structured plan:
   
   ```
   ## Implementation Plan: [Feature Name]
   
   ### Files to create
   - path/to/new-file.ts — [one-line description]
   
   ### Files to modify
   - path/to/existing-file.ts — [what changes]
   
   ### Tests to write
   - [AUTO] criterion → test description
   
   ### Edge cases requiring special handling
   - [edge case] → [approach]
   
   ### Spec ambiguities
   - [anything unclear that needs a decision]
   ```
   
   > Stop and show: the full plan  
   > Wait for: user approval or clarification on ambiguities before writing any code

4. **Write failing tests**  
   Write Vitest tests for every `[AUTO]` acceptance criterion. Each test must fail at this point (the feature doesn't exist yet). Follow the test patterns established in the project's existing test files.

5. **Confirm tests fail ← STOP POINT**  
   Run the tests. Report results in this format:
   ```
   Tests written: [N]
   Failing: [N] ✓ (expected)
   Passing: [N] ✗ (unexpected — investigate before implementing)
   ```
   > Stop and show: test results  
   > Wait for: confirmation to proceed with implementation

6. **Implement the feature**  
   Implement only what is needed to make the `[AUTO]` tests pass. Do not add features, abstractions, or "improvements" beyond the spec. Follow the constitution for naming, error handling, response shapes, and patterns.

7. **Report implementation changes**  
   List every file created or modified with one-line descriptions:
   ```
   Created:
   - app/api/v1/drills/route.ts — GET + POST handlers for drills endpoint
   
   Modified:
   - lib/validations.ts — added createDrillSchema
   - lib/db/drills.ts — added dbCreateDrill, dbGetDrillsBySeason
   ```

8. **Validate [MANUAL] criteria ← STOP POINT**  
   For each `[MANUAL]` criterion, assess it and report:
   - `PASS` — confirmed by code inspection or visual review
   - `FAIL` — not implemented or wrong
   - `NEEDS_HUMAN` — requires a real browser / user interaction to confirm
   
   > Stop and show: the full validation report  
   > Wait for: instruction on any FAILs before closing

9. **Fix any FAILs**  
   Address failures one at a time. After each fix, re-validate and update the report.

10. **Close out the feature**  
    When all criteria are `PASS` or `NEEDS_HUMAN`:
    - Update `specs/[feature].md` — mark each criterion as verified with date
    - Append to `FEATURE_LOG.md`:
      ```
      | [feature-name] | [date] | [AUTO tests]: [N] passing | [MANUAL]: [N] verified |
      ```

---

## Output

- Passing Vitest tests for all `[AUTO]` criteria
- Working implementation (all files listed)
- Validation report: every criterion marked PASS / FAIL / NEEDS_HUMAN
- Updated spec with verified criteria
- `FEATURE_LOG.md` entry

---

## Example Usage

```
Run the PTIV Cycle Runner for specs/add-drill.md.

Constitution is at CONSTITUTION.md.
Existing test helpers are in tests/helpers/db.ts and tests/setup.ts.
```

---

## Stop Points

| After Step | What to Show | What to Wait For |
|-----------|-------------|-----------------|
| Step 2 | Spec completeness check | Fix missing sections before continuing |
| Step 3 | Full implementation plan | User approval; decisions on ambiguities |
| Step 5 | Test run results (all failing) | Confirmation to proceed with implementation |
| Step 8 | Full validation report | Instructions on any FAILs |

---

## Error Handling

| Situation | Agent Response |
|-----------|---------------|
| Spec missing sections | Stop at Step 2: "The spec is missing [X]. Run the Feature Spec Writer to complete it first." |
| Untagged acceptance criteria | Stop at Step 2: "Criteria [list] are not tagged [AUTO] or [MANUAL]. Tag them before continuing." |
| Tests pass before implementation | Investigate: "These tests are passing before implementation — they may be testing the wrong thing. Review before continuing." |
| Implementation breaks existing tests | Stop: "These existing tests are now failing: [list]. Fix regressions before adding new features." |
| Spec conflict with constitution | Surface the conflict: "The spec says [X] but the constitution requires [Y]. Which takes precedence?" |
| Feature partially implemented | Stop: "It looks like [file] already has partial implementation. Should I build on it or start fresh?" |
