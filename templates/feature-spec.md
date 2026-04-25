# Feature: [Feature Name]

> Spec version: 1.0 | Status: Draft / Approved / Implemented / Validated
> Created: [DATE] | Last updated: [DATE]

---

## Summary

[One sentence. What does this feature do and who does it serve?
Example: "A user can create a new task within a project, setting its title, status, and optional assignee."]

---

## User Stories

> Format: "As a [user type], I can [action] so that [outcome]."
> Write 2–5 stories. Focus on behavior, not implementation.

- As a [user], I can [action] so that [outcome]
- As a [user], I can [action] so that [outcome]
- As a [user], I can [action] so that [outcome]

---

## Data Model

> Define every table, field, type, and relationship this feature touches.
> Use exact names — these become your code.

### New Tables / Changes

```prisma
// Example Prisma schema — adapt to your ORM
model EntityName {
  id          String   @id @default(cuid())
  fieldName   Type     // comment explaining the field
  optionalField Type?  // nullable — explain why optional
  
  // Relations
  foreignId   String
  foreign     ForeignModel @relation(fields: [foreignId], references: [id])
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

enum EnumName {
  VALUE_ONE
  VALUE_TWO
  VALUE_THREE
}
```

### Existing Tables Modified

| Table | Field | Change | Reason |
|-------|-------|--------|--------|
| [table] | [field] | Added / Removed / Changed type | [why] |

---

## UI / UX Behavior

> Describe both behavior (what happens) and visual design (what it looks like).
> Use tokens from CONSTITUTION.md Design System — never invent colors here.

### Visual Design
**Layout:** [full-width list / sidebar + content / centered card / other]
**Key components:** [list the shadcn/ui components — e.g., Sheet, Card, Badge, Button variant]
**Responsive behavior:**
  - Mobile (< 640px): [layout/behavior change]
  - Desktop (≥ 1024px): [layout/behavior change]
**Design tokens used:** [reference specific tokens from constitution — e.g., `status-active` badge, `accent` CTA button]

### Entry Point
[How does the user get to this feature? Button, navigation, URL?]

### Primary Interaction
[Step-by-step: what the user does and what happens]

1. User [action]
2. System [response]
3. User [action]
4. System [response]

### Form Fields (if applicable)

| Field | Type | Required | Validation | Default |
|-------|------|----------|-----------|---------|
| [name] | text/select/toggle | yes/no | [rules] | [value] |

### Loading States
[What does the user see while async operations are in progress?]

### Success State
[What happens after a successful action? Redirect? Toast? Animation?]

### Empty State
[What does the user see when there's no data to show?]

---

## Edge Cases & Validation

> This section is as important as the happy path. Think: what can go wrong?

| Scenario | Expected Behavior |
|----------|------------------|
| [field] empty | [validation message or behavior] |
| [field] too long | [truncation, error, or character counter] |
| Network error | [toast, retry, form state preserved?] |
| Unauthorized user | [redirect, error message, or 403] |
| Concurrent edit | [last-write-wins, conflict detection, or lock?] |
| Very long input | [how is extreme input handled?] |
| Special characters | [XSS safe? URL safe?] |
| [Feature-specific case] | [behavior] |
| [Feature-specific case] | [behavior] |

### Permission Rules
[Who can use this feature? What happens when someone without permission tries?]

---

## API Contract (required for any feature touching data)

> Spec every endpoint this feature introduces or modifies.
> The website calls Prisma directly (server components) — the API is for external consumers.
> Both must be specced separately.

```
### METHOD /api/v1/[resource]
Auth:     Required | None
Params:   [query params with types]
Body:     [request body shape]

Response 200/201:
  { data: { field: type, ... } }

Response 400:
  { error: "Validation failed", code: "VALIDATION_ERROR", fields: { fieldName: "message" } }

Response 401:
  { error: "Unauthorized", code: "UNAUTHORIZED" }

Response 403:
  { error: "Forbidden", code: "FORBIDDEN" }

Response 404:
  { error: "Not found", code: "NOT_FOUND" }
```

**Auth required:** Yes / No  
**Permission check:** [What role/ownership is verified]

---

## Server Action Contract (for form submissions from the website)

```typescript
// Server action or API endpoint signature
async function actionFeatureName(input: {
  field1: string;    // required
  field2?: string;   // optional
}): Promise<{
  success: boolean;
  data?: OutputType;
  error?: string;
}>
```

**Auth required:** Yes / No  
**Permission check:** [What role/ownership is verified]

---

## Acceptance Criteria

> This is your test plan. The feature is done when every item is checked.
> Mark as: ✅ PASS | ❌ FAIL | ⚠️ UNTESTABLE (requires manual test)

### Functional
- [ ] [Core behavior 1]
- [ ] [Core behavior 2]
- [ ] [Core behavior 3]

### Validation & Error Handling
- [ ] [Validation rule 1]
- [ ] [Error state 1]
- [ ] [Network failure handled]

### UI / UX
- [ ] [Loading state shown]
- [ ] [Empty state shown]
- [ ] [Success feedback shown]

### Accessibility
- [ ] All interactive elements keyboard accessible
- [ ] ARIA labels on buttons and inputs
- [ ] Focus management correct after interactions

### Technical
- [ ] No TypeScript errors
- [ ] No `any` types introduced
- [ ] Server action (not client-side fetch) used for mutations
- [ ] No console.log in committed code

---

## Out of Scope for This Feature

[Explicitly list what is NOT included in this spec, to prevent scope creep]

- [Not included item 1]
- [Not included item 2]

---

## Dependencies

[Does this feature depend on another feature being built first?]

- **Depends on:** [Feature name or "none"]
- **Blocked by:** [Issue, PR, or "nothing"]

---

## Implementation Notes (Post-Build)

> Fill in after implementation — for the record.

**Implemented:** [DATE]  
**Implemented by:** [Person or "Claude Code"]  
**Deviations from spec:** [Any changes made during implementation and why]  
**Manual validation notes:** [What was tested by hand]  
**Known issues:** [Any items deferred to follow-up]
