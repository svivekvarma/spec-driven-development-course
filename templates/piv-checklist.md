# PTIV Cycle Checklist

> Copy this checklist for every feature. Fill it in as you go.

**Feature:** [Name]  
**Spec file:** specs/[name].md  
**Prototype file:** prototypes/[name].html (if applicable)  
**Test file:** tests/[name].test.ts  
**Date started:** [DATE]  
**Date completed:** [DATE]

---

## DESIGN VALIDATION (Pre-Plan)

> Skip for minor changes. Run for any new page, new layout pattern, or first use of a component.

- [ ] Feature spec has a Visual Design subsection (components, tokens, responsive behavior)
- [ ] Prototype prompt sent to Claude Code with correct screen states specified
- [ ] Prototype opened in browser and reviewed
- [ ] Layout, badge colors, slide-over width, and mobile breakpoint all checked
- [ ] Spec updated to reflect any changes discovered during prototype review
- [ ] Prototype matches intent — ready to proceed to PLAN

**Prototype needed:** Yes / No — reason: ___  
**Spec changes made after prototype review:** ___

---

## PLAN Phase

- [ ] Agent has read `CONSTITUTION.md`
- [ ] Agent has read the feature spec (all 7 sections present)
- [ ] All acceptance criteria tagged `[AUTO]` or `[MANUAL]`
- [ ] Agent has produced a written implementation plan
- [ ] Plan lists all files to create/modify
- [ ] Plan lists which `[AUTO]` criteria get tests
- [ ] Plan identifies edge cases from the spec
- [ ] Plan flags any ambiguities or spec conflicts
- [ ] I have reviewed and approved the plan
- [ ] Ambiguities resolved and added back to spec

**Plan approved:** Yes / No  
**Changes requested before approval:** [List any changes]

---

## TEST Phase (Failing Tests First)

- [ ] Agent wrote Vitest tests for ALL `[AUTO]` criteria
- [ ] Tests saved to `tests/[feature].test.ts`
- [ ] Tests confirmed to FAIL before implementation begins
- [ ] No tests pass before implementation (if any do, spec may be wrong)

**`[AUTO]` criteria count:** ___  
**Tests written:** ___  
**All failing before impl:** Yes / No

---

## IMPLEMENT Phase

- [ ] Implementation started only after failing tests in place
- [ ] Implemented one feature at a time (no scope creep)
- [ ] Paused at complex decision points for confirmation
- [ ] All `[AUTO]` tests now PASS
- [ ] Agent produced a diff summary (files changed + one-line each)
- [ ] No files changed outside the plan's scope

**Files created:**
- [ ] [file path]

**Files modified:**
- [ ] [file path]

**Test run result:** ___ / ___ passing

---

## VALIDATE Phase

- [ ] Agent validated all `[MANUAL]` criteria: PASS / FAIL / NEEDS_HUMAN
- [ ] All FAILs reported and queued for fixing
- [ ] Fixes applied one at a time, re-validated each
- [ ] NEEDS_HUMAN items manually tested by a human
- [ ] Spec updated to reflect any implementation changes
- [ ] FEATURE_LOG.md updated

**Validation summary:**  
- `[AUTO]` tests: ___ passing  
- `[MANUAL]` PASS: ___  
- `[MANUAL]` FAIL: ___ → fixed: ___  
- `[MANUAL]` NEEDS_HUMAN: ___

**Manual test notes:**  
[What you checked by hand and results]

---

## Post-Feature Checks

- [ ] No TypeScript errors (`tsc --noEmit`)
- [ ] No new `any` types introduced
- [ ] No `console.log` in committed code
- [ ] API responses follow constitution's `{ data }` / `{ error, code }` format
- [ ] Keyboard navigation tested
- [ ] Mobile: checked at 375px width (if applicable)
- [ ] Constitution still accurate (update if needed)
- [ ] Ready to start next feature

---

## Lessons Learned

> Fill this in after each feature — what would you spec differently next time?

[Notes for improving future specs or the PTIV process]
