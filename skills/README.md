# Agent Skills

Ready-to-use workflows for your AI coding agent. Copy the example prompt from any skill and paste it into Claude Code, Copilot, or Cursor.

## What are skills?

A skill is a structured, multi-step prompt that encodes a repeatable workflow. Instead of re-writing the same instructions every session, you paste one prompt and the agent follows a consistent process with explicit stop points and output formats.

Skills are different from one-off prompts:
- They have **prerequisites** — the agent checks before starting
- They have **stop points** — the agent pauses and waits for your input at key decisions
- They produce **defined outputs** — same format every time
- They have **error handling** — the agent tells you what's wrong instead of guessing

## Available Skills

| Skill | Use When | File |
|-------|----------|------|
| Feature Spec Writer | Starting any new feature — before implementation | [feature-spec-writer.md](./feature-spec-writer.md) |
| PTIV Cycle Runner | Implementing a fully specced feature end-to-end | [ptiv-runner.md](./ptiv-runner.md) |
| Reverse Spec | Documenting existing code before changing it | [reverse-spec.md](./reverse-spec.md) |
| API Contract Audit | Verifying implementation matches spec before merging | [api-contract-audit.md](./api-contract-audit.md) |
| Security Review | Reviewing auth, data access, and API changes before merging | [security-review.md](./security-review.md) |

## How to use a skill

**Option 1 — Paste the example prompt directly:**

Each skill file has an "Example Usage" section with a ready-to-copy prompt. Fill in the `[brackets]` with your specifics and paste it into your agent.

**Option 2 — Reference the skill file:**

Point your agent at the file:
```
Read skills/feature-spec-writer.md and run it for a "Create Season" feature.
Description: coaches can create a new season with a name, start date, and sport type.
```

**Option 3 — Add to CLAUDE.md for automatic loading:**

If you use a skill on every project, add it to your `CLAUDE.md`:
```markdown
## Skills
The following skills are available in the `skills/` directory.
Before speccing any feature, run the Feature Spec Writer skill.
Before merging any PR, run the Security Review skill.
```

## Recommended workflow

```
New feature:
  Feature Spec Writer → (review spec) → PTIV Cycle Runner → Security Review

Legacy code:
  Reverse Spec → (review spec) → Feature Spec Writer (for modernization) → PTIV Cycle Runner

Pre-merge:
  API Contract Audit + Security Review
```

## Creating your own skills

Use `templates/agent-skill.md` as your starting point. Good skill candidates are workflows you run more than twice — if you're rewriting the same instructions, encode them once.

See [Module 07](../07-agent-skills/README.md) for a full lesson on building skills.
