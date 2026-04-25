# Skill: Reverse Spec

> Version: 1.0 | Compatible with: Claude Code / Copilot / Cursor

---

## Trigger

Use this skill when you need to understand and document existing code before changing, modernizing, or replacing it. Never modify legacy code without reverse-speccing it first.

---

## Prerequisites

- [ ] You have read access to the file(s) to analyze
- [ ] You know (roughly) what the code is supposed to do
- [ ] A `specs/legacy/` directory exists or can be created

---

## Inputs

| Input | Required | Description |
|-------|----------|-------------|
| File path(s) | Yes | One or more files to reverse-spec |
| Business context | No | Any domain knowledge about what the code should do — even partial context helps |
| Related files | No | Callers, tests, DB schemas — anything that illuminates the code's behavior |

---

## Steps

1. **Read all specified files**  
   Read every file listed, plus any directly related files (callers, schemas, type definitions) that help clarify behavior. Do not skip anything — missing context leads to incomplete specs.

2. **Produce the behavioral spec**  
   Write a spec that captures what the code *actually does* — not what it should do or what the variable names suggest. Include:
   
   - **Summary** — what this module does in plain English
   - **Inputs and outputs** — types, constraints, defaults, what null/undefined means
   - **Business rules** — numbered list, exhaustive. If a rule is implicit (baked into a conditional), still document it
   - **Side effects** — database writes, file system, events, emails, external API calls, cache invalidations
   - **Error handling** — what errors are caught, what's thrown, what's swallowed silently
   - **Unknowns / assumptions** — anything the code implies but doesn't make explicit; flag clearly with ⚠️

3. **Ask for business context ← STOP POINT**  
   Present the behavioral spec draft and ask:
   > "Are there business rules or context I missed that aren't visible in the code?  
   > Anything the code used to do, was supposed to do, or should never do?"
   
   > Stop and show: the behavioral spec draft  
   > Wait for: any corrections, additions, or domain context the user provides

4. **Incorporate answers**  
   Update the spec with any new information. Re-flag unknowns that were clarified. Add any rules that were implicit in business knowledge but not in the code.

5. **Add modernization targets**  
   After the behavioral spec, add a **Modernization Targets** section:
   
   - **KEEP** — behavior that is working and intentional; must survive any rewrite
   - **IMPROVE** — tech debt, missing validation, incomplete error handling, untested paths
   - **REMOVE** — dead code, deprecated patterns, behavior that should not carry forward
   
   Be specific: "KEEP: the idempotency check on line 47" is more useful than "KEEP: error handling".

6. **Save the spec**  
   Write the final spec to `specs/legacy/[module-name].md`.  
   Confirm: "Reverse spec saved to `specs/legacy/[module-name].md`. Safe to begin modernization planning."

---

## Output

**Format:** Markdown file  
**Location:** `specs/legacy/[module-name].md`  
**Structure:**
```
# Reverse Spec: [Module Name]

## Summary

## Inputs and Outputs

## Business Rules
1. ...
2. ...

## Side Effects

## Error Handling

## Unknowns / Assumptions
⚠️ ...

## Modernization Targets

### KEEP
- ...

### IMPROVE
- ...

### REMOVE
- ...
```

---

## Example Usage

```
Run the Reverse Spec skill on legacy/services/roster-service.js.

Context: this service handles adding and removing players from a team.
I know it used to send an email on add, but I'm not sure if it still does.
Related schema is in legacy/db/schema.sql.
```

---

## Stop Points

| After Step | What to Show | What to Wait For |
|-----------|-------------|-----------------|
| Step 3 | Complete behavioral spec draft | Business context, corrections, domain knowledge |

---

## Error Handling

| Situation | Agent Response |
|-----------|---------------|
| File not found | Stop: "Could not read [path]. Verify the path and try again." |
| Code is minified / obfuscated | Note the limitation: "This file appears minified. The behavioral spec may be incomplete — provide the source version if available." |
| Behavior is ambiguous | Flag with ⚠️ in the Unknowns section; ask in Step 3 |
| No tests exist | Note in the spec: "No tests found for this module — behavior is unverified" |
| Code references other legacy modules | Read those too before writing the spec, or flag: "This module calls [X] which I haven't read — the spec may be incomplete." |

---

## Variations

### Deep audit mode
Include a **Test Gap Analysis** section: for each business rule, assess whether it has test coverage. Rate: COVERED / PARTIAL / NONE.

### API surface only
If you only need to reverse-spec the public interface (not internals), focus Steps 2–4 on inputs, outputs, and error codes only — skip internal business rules.

### Spec before PR review
Use this to reverse-spec the *before* state of a file you're about to rewrite, so reviewers can compare old behavior vs. new behavior explicitly.
