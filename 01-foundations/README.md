# Module 01 — Foundations: Why Specs Beat Vibes 🏈

---

## The Problem With Vibe Coding

You open Claude Code and type:

> "Build me a sports team manager for rec leagues."

The agent builds *something*. It picks a framework, a database, an auth strategy, a folder structure — all based on what it sees most often in its training data. You didn't ask for Next.js with Prisma and JWT auth, but that's what you got. Next prompt:

> "Add a dashboard for the coach."

The agent adds a dashboard. It makes five new assumptions. Now you have inconsistencies: the dashboard uses a different data fetching pattern than the team page, component naming conventions changed mid-build, and there's no concept of a "season" even though that's how rec leagues actually work.

By feature 5, you're spending more time correcting the agent than building.

**This is the core problem:** agents have no memory of your *intent* — only your last message.

---

## What Specs Actually Do

A spec is a document the agent reads *before every action*. It answers:

- What are we building and why?
- What tech decisions have we already made?
- What conventions must be followed?
- What does "done" look like for this feature?

When an agent has a spec, it can't go rogue. The spec is the source of truth.

---

## The Spec-Driven Mindset Shift

| Old Mental Model | Spec-Driven Mental Model |
|-----------------|--------------------------|
| "I'll describe what I want" | "I'll define what I want precisely" |
| Agent is a pair programmer | Agent is an implementer; you are the architect |
| Fix mistakes after the fact | Prevent mistakes by specifying upfront |
| One big prompt | Spec + short focused prompt |
| Agent remembers context | Spec IS the memory |

---

## Anatomy of a Spec (Preview)

There are two kinds of specs you'll write:

**1. The Project Constitution** — written once, updated rarely. Covers mission, tech stack, conventions, architecture decisions, non-negotiables. Like a team's playbook before the season starts.

**2. Feature Specs** — written per feature, before implementation. Covers what the feature does, edge cases, acceptance criteria, data models, UI behavior, and API contracts.

---

## Scenario: The PlayBook Origin 🏈

**Context:** You're building PlayBook — a team management tool for rec league coaches. Coaches need to manage their roster, schedule practice drills, and coordinate game-day logistics. You have a weekend to get an MVP working.

### Without a spec (vibe session):

**You:** "Build a sports team manager. Coaches can manage drills and players."

**Agent builds:**
- Next.js 14 with App Router
- SQLite with Drizzle ORM
- No auth (it assumed single-user)
- A `tasks` table — it called them "tasks" not "drills"
- A single page listing all tasks with a text input to add new ones

**Next prompt:** "Add seasons so drills belong to a season."

**Agent:** Adds a `seasons` table, adds `seasonId` to tasks, creates a `/seasons` route, uses a completely different fetch pattern (switched from server components to client-side fetch because the page was getting complex), and still calls them "tasks" in half the codebase.

**Your reaction:** The naming is inconsistent, the data fetching is split across two patterns, and the domain vocabulary is wrong throughout. You spend 45 minutes refactoring what should have been 5 lines of context. This will keep happening.

---

### With a spec (SDD session):

Before writing a line of code, you spend 20 minutes writing a constitution:

```
App: PlayBook — rec league team manager
Tech: Next.js 14 App Router, Postgres, Prisma, Clerk auth
Data fetching: server components always, no client-side fetch for page data
Domain vocabulary: Team, Season, Drill, Roster, Coach, Player
  — use these exact terms, never substitute "task" for "drill"
MVP scope: teams, seasons, drills (assigned to players), roster management
```

Now every prompt is grounded: "Implement the drill list page per the spec."

The agent reads the constitution first. It uses Prisma (not Drizzle). It uses server components. It calls them "drills" — not "tasks," not "activities," not "items." The second feature aligns with the first.

**Result:** Less correction, more game time. 🏆

---

## Anti-Patterns to Recognize

### Anti-Pattern 1: The God Prompt
> "Build a full-featured sports team manager with auth, roster management, drills, game scheduling, stats tracking, a coach dashboard, and mobile support."

**Problem:** Too much scope, agent makes 50 assumptions, nothing is right.

**Fix:** Spec first, then one feature at a time.

---

### Anti-Pattern 2: The Reactive Loop
> "That's wrong, fix it." → "Still wrong, try again." → "Undo that."

**Problem:** No spec means no ground truth. You're correcting by feel, like a coach who never drew up a play.

**Fix:** Write an acceptance criterion. "The drill list must show drill name, type badge, status badge, and assigned player. Clicking a drill opens a detail slide-over."

---

### Anti-Pattern 3: Context Amnesia
After 20 messages, the agent forgets decisions made in message 3.

**Problem:** Chat history is not a spec.

**Fix:** Decisions live in `CONSTITUTION.md`, not in chat. The agent reads it fresh every session.

---

### Anti-Pattern 4: The Mystery Implementation
Agent writes 200 lines you don't understand. It "works" but you can't maintain it.

**Problem:** No spec means no constraint on complexity.

**Fix:** Spec includes a complexity budget: "This feature should be implementable in under 100 lines. Prefer readability over cleverness."

---

### Anti-Pattern 5: The Unexplained Rule

You write "use server components." The agent complies. Three features later, it faces an edge case — a component that could be client-side — and silently switches, breaking your pattern.

**Problem:** Rules without reasons break at edge cases.

**Fix:** Every architecture decision needs a *why*. "Use server components because Clerk auth tokens must stay server-side and we want to avoid loading states." Now the agent can reason about novel situations, not just follow a rule literally.

> **Edge cases** are the unexpected situations a spec must account for: empty data, network failures, permission denials, concurrent edits, extreme inputs, error states. A spec without edge cases is a spec that only works on the happy path.

---

## Exercises

### Exercise 1.1 — Spot the Spec Gaps

Read each vague prompt below. Write down 5 questions the agent would need answered to implement it correctly. Then write a one-paragraph spec that answers those questions.

**Prompt A:** "Add player authentication."

Questions to answer:
1. ?
2. ?
3. ?
4. ?
5. ?

**Prompt B:** "Build a coach dashboard."

**Prompt C:** "Add game schedule notifications."

---

### Exercise 1.2 — Vibe vs. Spec Comparison

Take a project you've built with an AI agent, or use the PlayBook vibe session from this module's scenario as your example. Answer:

1. What were the three biggest "agent surprises" — things the agent built that you didn't ask for or that conflicted with earlier choices?
2. For each surprise, what one-sentence spec rule would have prevented it?
3. Write those three rules. These are the seeds of your project's constitution.

---

### Exercise 1.3 — Cost of Ambiguity

For the following feature request, list all the decisions an agent must make silently if you provide no spec:

**Request:** "Add a way for coaches to filter drills."

Think about: UI (dropdown? buttons? URL params?), filter fields (status? type? assigned player? season?), persistence (saved filters? session? URL?), mobile behavior, empty state, interaction with pagination.

Write a spec that removes all ambiguity. Then count how many decisions you made vs. how many the agent would have had to guess.

---

## Key Takeaways

- Agents don't fail because they're bad — they fail because they lack specification
- Specs are the agent's memory, architecture doc, and acceptance criteria all in one
- The investment in speccing upfront pays back 3x in less rework
- A spec doesn't need to be long — it needs to be precise
- Domain vocabulary in the constitution prevents a whole class of inconsistency bugs

---

## 📚 Resources & Setup

### AI Coding Agents — Get Set Up
| Agent | Platform | Setup Guide |
|-------|----------|-------------|
| [Claude Code](https://claude.ai/code) | CLI + IDE | [Installation & Quickstart](https://docs.anthropic.com/en/docs/claude-code/quickstart) |
| [GitHub Copilot](https://github.com/features/copilot) | VS Code / JetBrains | [Getting Started](https://docs.github.com/en/copilot/getting-started-with-github-copilot) |
| [Cursor](https://cursor.so) | Native IDE | [Docs](https://docs.cursor.so/) |
| [JetBrains AI](https://www.jetbrains.com/ai/) | IntelliJ / PyCharm / WebStorm | [AI Assistant Guide](https://www.jetbrains.com/help/idea/ai-assistant.html) |

### Further Reading
- [Shape Up by Basecamp](https://basecamp.com/shapeup) — A philosophy for scoping features; pairs well with SDD
- [The Original DeepLearning.AI Course](https://www.deeplearning.ai/short-courses/spec-driven-development-with-coding-agents/) — Video version by Paul Everitt (JetBrains)
- [Readme-Driven Development](https://tom.preston-werner.com/2010/08/23/readme-driven-development.html) — Write the README before the code

---

## Navigation

**← [Course Home](../README.md)**  
**Next → [Module 02: Project Constitution](../02-project-constitution/README.md)**
