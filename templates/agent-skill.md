# Skill: [Skill Name]

> Version: 1.0 | Created: [DATE] | Compatible with: Claude Code / Copilot / Cursor

---

## Trigger

> When should someone use this skill? Complete this sentence:
> "Use this skill when..."

[One sentence description of the trigger condition]

---

## Prerequisites

> What must be true before running this skill?

- [ ] [Required file or setup, e.g., "CONSTITUTION.md exists at project root"]
- [ ] [Required context, e.g., "Feature spec is complete (all 6 sections)"]
- [ ] [Required tool/access, e.g., "Read access to the codebase"]

---

## Inputs

> What information does the agent need to run this skill?

| Input | Required | Description |
|-------|----------|-------------|
| [Input 1] | Yes/No | [What it is and where to find it] |
| [Input 2] | Yes/No | [What it is and where to find it] |
| [Input 3] | Yes/No | [What it is and where to find it] |

---

## Steps

> The exact sequence the agent follows. Be precise — vague steps = inconsistent results.

1. **[Step name]**  
   [Exact instruction. What to read, check, or produce.]

2. **[Step name]**  
   [Exact instruction. Include what to do if a condition is not met.]

3. **[Step name] ← STOP POINT**  
   [Present output. Wait for user input before continuing.]
   > Stop and show: [what to show the user]
   > Wait for: [what the user needs to confirm/provide]

4. **[Step name]**  
   [Continue only after user approval from step 3.]

5. **[Step name]**  
   [Final step — produce output.]

---

## Output

> What does this skill produce? Be specific about format.

**Format:** [Markdown file / Code / Report / Updated file]  
**Location:** [Where to save the output, e.g., "specs/[feature-name].md"]  
**Structure:** [Outline of output format if complex]

---

## Example Usage

> Copy this prompt to invoke the skill.

```
[Exact prompt text a user would type to invoke this skill.
Include placeholders in [brackets] for the user to fill in.]

Example:
"Run the [Skill Name] skill on [input]. 
[Any additional context the user should provide.]"
```

---

## Stop Points

> When should the agent pause and wait for user input?

| After Step | What to Show | What to Wait For |
|-----------|-------------|-----------------|
| Step [N] | [Output to present] | [User decision needed] |
| Step [N] | [Output to present] | [User decision needed] |

---

## Error Handling

> What should the agent do if something goes wrong?

| Situation | Agent Response |
|-----------|---------------|
| [Prerequisite missing] | Stop and tell user: "[message]" |
| [Input invalid] | Stop and tell user: "[message]" |
| [Ambiguity in input] | Ask clarifying question before continuing |

---

## Variations

> Optional modes that change the skill's behavior.

### [Variation Name]
[When to use and what changes]

### [Variation Name]  
[When to use and what changes]

---

## Quality Checklist

> Before publishing this skill, verify:

- [ ] Steps are numbered and in correct order
- [ ] Every STOP POINT is explicit
- [ ] Error handling covers common failure modes
- [ ] Example usage is copy-paste ready
- [ ] Tested at least 3 times on real input

---

## Changelog

| Version | Date | Change |
|---------|------|--------|
| 1.0 | [DATE] | Initial version |
