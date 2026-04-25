# Skill: Feature Spec Writer

> Version: 1.0 | Compatible with: Claude Code / Copilot / Cursor

---

## Trigger

Use this skill at the start of any new feature — before any implementation begins.

---

## Prerequisites

- [ ] `CONSTITUTION.md` exists at the project root and is complete
- [ ] You have a feature name and at least a one-sentence description
- [ ] No implementation has started yet

---

## Inputs

| Input | Required | Description |
|-------|----------|-------------|
| Feature name | Yes | Short slug used for the output filename (e.g., `edit-drill`) |
| Feature description | Yes | One sentence: what the feature does and who it's for |
| Constitution | Yes | `CONSTITUTION.md` at the project root |
| Existing specs | No | Any related specs in `specs/` for context |

---

## Steps

1. **Read the constitution**  
   Read `CONSTITUTION.md` completely. Note: tech stack, data model, API conventions, design system, role hierarchy, and any constraints that affect this feature.

2. **Ask clarifying questions**  
   Ask the user all of the following before writing anything:
   - Who uses this feature and in what context? (Which role: coach, captain, player?)
   - What triggers this feature? (Button click, page load, form submit?)
   - What are the key UI interactions step by step?
   - What data is created, read, updated, or deleted?
   - What API endpoints does this need? (Or does it use server actions?)
   - What validation rules apply? (Required fields, formats, limits)
   - What permissions are required? (Who can and cannot use this?)
   - What can go wrong? (Network failure, duplicate, not found, forbidden)
   - What does "done" look like? How would a QA tester confirm it works?
   - Are there any edge cases or known gotchas?

3. **Wait for answers ← STOP POINT**  
   Do not proceed until the user has answered all questions. If they skip any, ask again — partial answers produce incomplete specs.
   > Stop and show: the list of unanswered questions  
   > Wait for: complete answers before continuing

4. **Draft the feature spec**  
   Write a complete spec with all seven sections:

   ```
   # Feature Spec: [Feature Name]
   
   ## Summary
   ## User Stories
   ## Data Model
   ## API Contract
   ## UI/UX Behavior
     ### Visual Design
   ## Edge Cases
   ## Acceptance Criteria
   ```

   Tag each acceptance criterion `[AUTO]` (testable by Vitest/automated) or `[MANUAL]` (requires human review).

5. **Ask for feedback ← STOP POINT**  
   Present the complete draft and ask:
   > "Does this spec capture everything you intended? What's missing or wrong?"  
   
   Wait for the user's review before saving.

6. **Revise based on feedback**  
   Update the spec to address all gaps or corrections. If significant sections change, ask once more: "Is this version ready to save?"

7. **Save the spec**  
   Write the finalized spec to `specs/[feature-name].md`.  
   Confirm: "Spec saved to `specs/[feature-name].md`. Ready to run PTIV when you are."

---

## Output

**Format:** Markdown file  
**Location:** `specs/[feature-name].md`  
**Structure:**
```
# Feature Spec: [Feature Name]

## Summary
One paragraph: what this feature does, who it's for, and why it matters.

## User Stories
- As a [role], I want to [action] so that [outcome].

## Data Model
Tables/fields created or modified. Schema changes if any.

## API Contract
Endpoint, method, auth, request body, response shape, error codes.

## UI/UX Behavior
Step-by-step interaction flow. Component choices. Responsive behavior.

### Visual Design
Layout, component tokens, responsive breakpoints, design system references.

## Edge Cases
What can go wrong and how the system handles it.

## Acceptance Criteria
- [AUTO] Specific, testable condition
- [MANUAL] Visual or UX condition requiring human review
```

---

## Example Usage

```
Run the Feature Spec Writer skill for an "Edit Drill" feature.

Feature description: Coaches can update a drill's title, type, duration,
and assignee after it's been created. Changes are reflected immediately.

My constitution is at CONSTITUTION.md.
```

---

## Stop Points

| After Step | What to Show | What to Wait For |
|-----------|-------------|-----------------|
| Step 3 | List of clarifying questions | Complete answers to all questions |
| Step 5 | Full spec draft | User review: corrections, additions, approval |

---

## Error Handling

| Situation | Agent Response |
|-----------|---------------|
| `CONSTITUTION.md` not found | Stop: "CONSTITUTION.md is missing. Create it before speccing features — it defines the constraints every spec must follow." |
| Feature description too vague | Ask: "Can you describe the feature in one sentence: [who] can [do what] so that [outcome]?" |
| User skips clarifying questions | Re-ask only the unanswered ones. Do not write the spec with gaps. |
| Spec conflicts with constitution | Highlight the conflict: "The constitution says [X]. This spec implies [Y]. Which takes precedence?" |
| User approves spec with missing sections | Note the missing section: "The [section] is empty. Should we leave it as a placeholder or fill it in now?" |

---

## Variations

### API-only feature
Skip the UI/UX Behavior and Visual Design sections. Focus the API Contract section on request/response shapes, auth requirements, and all error codes.

### UI-only feature (no new API)
Skip the API Contract section. Focus UI/UX Behavior on the full interaction flow including loading states, empty states, and error states.

### Reverse-spec mode
If speccing an *existing* feature to document what's already built, use the **Reverse Spec** skill instead — it reads code and produces a behavioral spec.
