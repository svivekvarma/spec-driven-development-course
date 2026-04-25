# Skill: Security Review

> Version: 1.0 | Compatible with: Claude Code / Copilot / Cursor

---

## Trigger

Use this skill before merging any PR that touches authentication, authorization, data access, form handling, or API endpoints. When in doubt, run it — false positives are cheap; missed vulnerabilities are not.

---

## Prerequisites

- [ ] You have read access to the changed files
- [ ] You know the authentication system in use (Clerk, NextAuth, custom JWT, etc.)
- [ ] You know the authorization model (roles, resource ownership, team membership, etc.)

---

## Inputs

| Input | Required | Description |
|-------|----------|-------------|
| Changed files or git diff | Yes | The files to review — list file paths or paste a diff |
| Auth system | No | What authentication library is in use (helps interpret auth checks correctly) |
| Role model | No | Brief description of roles and permissions (e.g., "COACH can edit, PLAYER read-only") |

---

## Steps

1. **Read all changed files**  
   Read every file listed. Also read any auth utilities, validation schemas, or DB helpers they call — security issues often live in dependencies, not the handler itself.

2. **Check each change against the security checklist**  
   Review every changed file for:
   
   **Authentication**
   - Are protected routes/actions actually checking that the user is logged in?
   - Is the auth check happening before any data access?
   - Are session tokens stored safely? (Never in localStorage, not in cookies without httpOnly)
   
   **Authorization**
   - Is the code checking not just "logged in" but "has permission for *this specific resource*"?
   - Is resource ownership verified? (e.g., a user can only edit their own team, not any team)
   - Are role checks consistent? (If coaches-only, is that checked everywhere this resource is accessed?)
   
   **Input Validation**
   - Is all user input validated server-side? (Client-side validation is UX, not security)
   - Are types, lengths, and allowed values enforced?
   - Are enum values validated (not just cast) before hitting the DB?
   
   **Injection**
   - Are there any raw SQL queries with user input? (Use parameterized queries / ORM only)
   - Is there any `eval()`, `Function()`, or dynamic code execution with user data?
   
   **XSS**
   - Is there any `dangerouslySetInnerHTML`? If so, is the content sanitized?
   - Are user-generated strings rendered without escaping anywhere?
   
   **Mass Assignment**
   - Do API endpoints accept only the fields they should? (No `...body` spreading into DB calls)
   - Are read-only fields (id, createdAt, role) protected from user writes?
   
   **Data Exposure**
   - Do API responses leak sensitive fields? (passwords, tokens, internal IDs, other users' data)
   - Do error messages reveal internal structure? (stack traces, DB schema, file paths)
   
   **Rate Limiting**
   - Do sensitive endpoints (login, signup, invite, password reset) have rate limiting?
   - Do bulk-read endpoints have pagination limits?

3. **Produce the security report ← STOP POINT**  
   For each file or change, assign:
   - `PASS` — no issues found
   - `WARN` — potential issue worth a second look; not a clear vulnerability
   - `FAIL` — clear vulnerability — do not merge until resolved
   
   Format:
   ```
   ## Security Review Report
   
   ### app/api/v1/drills/route.ts — PASS
   Auth check before data access. Role check correct. Input validated via Zod.
   Response shape does not leak sensitive fields.
   
   ### lib/actions/roster.ts — WARN
   Authorization: the server action checks `userId` but not team membership.
   A user from a different team could call this action if they know the team ID.
   Recommend: add `dbIsTeamMember(teamId, userId)` check before mutation.
   
   ### app/api/v1/admin/users/route.ts — FAIL
   No authentication check on this route. Any unauthenticated request can
   read the full user list. Add `requireAuth()` before the DB query.
   ```
   
   End with a summary:
   ```
   Summary: [N] PASS | [N] WARN | [N] FAIL
   Merge recommendation: [CLEAR TO MERGE / DO NOT MERGE — resolve FAILs first]
   ```
   
   > Stop and show: the full security report  
   > Wait for: user decision on each WARN and FAIL

4. **For each WARN or FAIL, suggest the fix**  
   Be specific: name the file, the line or function, and the exact change needed. Do not just describe the vulnerability — describe the fix.

---

## Output

**Format:** Inline report (displayed, not saved)  
**Structure:** One section per file: verdict + explanation + fix recommendation  
**Summary line:** `[N] PASS | [N] WARN | [N] FAIL` + merge recommendation

---

## Example Usage

```
Run the Security Review skill on these changed files:
  - app/api/v1/roster/route.ts
  - lib/actions/team-member.ts
  - lib/auth.ts

Auth system: Clerk v5 with requireAuth() helper.
Role model: COACH (full access), CAPTAIN (read + limited write), PLAYER (read-only).
```

---

## Stop Points

| After Step | What to Show | What to Wait For |
|-----------|-------------|-----------------|
| Step 3 | Full security report | User decisions on WARNs and FAILs |

---

## Error Handling

| Situation | Agent Response |
|-----------|---------------|
| File not found | Stop: "Could not read [path]. Verify the path and re-run." |
| Auth system unknown | Proceed conservatively: flag any auth-looking checks as WARN until the pattern is confirmed. |
| Third-party library call with unclear behavior | Flag as WARN: "This calls [library].[method] — verify this does [expected behavior] and doesn't expose [concern]." |
| No auth checks visible in changed files | Flag as WARN: "No auth checks visible in these files. Confirm auth is enforced upstream (middleware, layout) before these handlers are reached." |

---

## Variations

### Pre-merge gate
Run this as a required step before any PR touching auth, API routes, or data mutations. Any FAIL blocks the merge.

### Auth model audit
Focus only on authorization checks (not the full checklist). Useful when adding a new role or changing permission rules across the whole app.

### Dependency review
Extend Step 1 to include newly added npm packages. Check for known CVEs, overly broad permissions, or access to sensitive APIs.
