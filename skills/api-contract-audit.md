# Skill: API Contract Audit

> Version: 1.0 | Compatible with: Claude Code / Copilot / Cursor

---

## Trigger

Use this skill before merging any PR that modifies API routes, to verify the implementation matches its spec. Also useful after any refactor touching shared API infrastructure.

---

## Prerequisites

- [ ] Feature spec(s) exist with complete **API Contract** sections
- [ ] Route handler file(s) exist and are readable
- [ ] Constitution is available for response shape conventions

---

## Inputs

| Input | Required | Description |
|-------|----------|-------------|
| Spec file(s) | Yes | Feature spec files containing API Contract sections |
| Route file(s) | Yes | The implemented API route handler files to audit |
| Constitution | No | `CONSTITUTION.md` — used to verify error response shape conventions |

---

## Steps

1. **Read the specs**  
   Read the API Contract section of every specified feature spec. For each endpoint, extract:
   - HTTP method and URL pattern
   - Authentication requirement (public, any authenticated user, specific role)
   - Request body schema (required fields, types, validation rules)
   - Success response shape (status code, body structure, field names)
   - All documented error codes and their conditions

2. **Read the implementations**  
   Read every specified route handler file completely. Also read any validation schemas, DB helpers, or auth utilities they call — the audit covers the full request-handling chain, not just the handler function.

3. **Audit each endpoint**  
   For each endpoint documented in the specs, check the implementation:
   - HTTP method matches spec
   - URL pattern matches spec
   - Auth requirement is enforced (not just checked — actually enforced before data access)
   - Request body validation matches spec (same required fields, same rules, correct error returned)
   - Response shape matches spec (same field names, same types, same nesting)
   - All documented error codes are implemented and triggered by the correct conditions
   - Error response shape follows the constitution format

4. **Produce the audit report ← STOP POINT**  
   For each endpoint, assign one of:
   - `MATCH` — implementation fully matches spec
   - `DRIFT` — implementation differs from spec (describe the exact gap)
   - `MISSING` — spec documents an endpoint that isn't implemented
   - `UNDOCUMENTED` — implementation has an endpoint not in the spec
   
   Format:
   ```
   ## API Contract Audit Report
   
   ### POST /api/v1/drills — MATCH
   All fields, auth, and response shape match the spec.
   
   ### GET /api/v1/drills/:drillId — DRIFT
   Spec says: returns 404 for soft-deleted drills
   Implementation: returns 200 with deletedAt field visible
   Fix: implementation — add `where: { deletedAt: null }` to the query
   
   ### DELETE /api/v1/drills/:drillId — MISSING
   Spec documents this endpoint but no handler exists.
   Fix: implementation — create the route handler
   ```
   
   > Stop and show: the full audit report  
   > Wait for: user decision on each DRIFT and MISSING

5. **For each DRIFT or MISSING, state the fix**  
   Be explicit: state whether the **spec** or the **implementation** needs updating, and why. If the implementation diverges intentionally (the spec is outdated), the spec must be updated — not silently left stale.

---

## Output

**Format:** Inline report (displayed, not saved)  
**Structure:** One section per endpoint: status + explanation + fix recommendation  
**Summary line:** `[N] MATCH | [N] DRIFT | [N] MISSING | [N] UNDOCUMENTED`

---

## Example Usage

```
Run the API Contract Audit skill.

Spec: specs/add-drill.md
Route files:
  - app/api/v1/drills/route.ts
  - app/api/v1/drills/[drillId]/route.ts

Also check against the error response shape in CONSTITUTION.md.
```

---

## Stop Points

| After Step | What to Show | What to Wait For |
|-----------|-------------|-----------------|
| Step 4 | Full audit report | User decisions on DRIFTs and MISSINGs |

---

## Error Handling

| Situation | Agent Response |
|-----------|---------------|
| Spec has no API Contract section | Note: "The spec for [feature] has no API Contract section — skipping. Add one if this feature has API endpoints." |
| Route file not found | Stop: "Could not read [path]. Verify the file path and re-run." |
| Spec is ambiguous | Flag in the report: "AMBIGUOUS — the spec says [X] but could mean [Y]. Clarify before auditing." |
| Multiple specs share an endpoint | Audit all — flag if they conflict with each other. |
| Validation schema is in a separate file | Read it. Auditing only the route handler without the schema is incomplete. |

---

## Variations

### Pre-merge gate
Run this as a required step before any PR that touches `app/api/`. If any DRIFT or MISSING items exist, the PR should not merge until they are resolved.

### Spec-first audit
Use this before writing a single line of implementation — run it against an empty implementation to generate a "100% MISSING" report that becomes your implementation checklist.

### Breaking change detection
Run this against the same spec + implementation before and after a refactor. Any new DRIFTs introduced by the refactor are potential breaking changes for API consumers.
