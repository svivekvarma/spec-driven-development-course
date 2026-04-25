# 🚀 Module 00 — Your First Spec-Driven Session

> You already know how to code. This module is about experiencing the difference between vibe coding and spec-driven development firsthand — before any theory. Think of it as the pre-season scrimmage before the real game.

---

## What You'll Do

1. 🎲 Run a **vibe coding session** on a small feature — document what the agent assumes
2. 📋 Run a **spec-driven session** on the same feature — feel how different it is
3. 🏆 Walk away with a clear "before/after" mental model that makes everything else in this course click

**Time:** ~45 minutes  
**Output:** Your first mini constitution, your first feature spec, and the aha moment that makes SDD stick

---

## Prerequisites

> 💰 **Before installing anything**, check [TOOLS-AND-COSTS.md](../TOOLS-AND-COSTS.md) for a full breakdown of what's free, what has a free tier, and what (if anything) costs money. Short version: it's all free or free-tier eligible.

- An AI coding agent up and running. Recommended: **[Claude Code](https://docs.anthropic.com/en/docs/claude-code/quickstart)**. Alternatives: [Cursor](https://cursor.so) (free tier), [GitHub Copilot](https://docs.github.com/en/copilot/getting-started-with-github-copilot) (free in VS Code).
- [Node.js 18+](https://nodejs.org/) installed — run `node -v` to confirm
- [Git](https://git-scm.com/) installed — run `git --version` to confirm
- Any web framework experience (we're using Next.js but you don't need to know it upfront)

---

## Part 1 — The Vibe Session 🎲 (15 min)

Spin up a fresh Next.js app. We're going to build a simple drill tracker the way most developers currently use AI — prompt, react, repeat.

```bash
npx create-next-app@latest playbook-vibe --typescript --tailwind --app --no-src-dir
cd playbook-vibe
```

Open it in your editor and fire up your agent. Now run these three prompts **one at a time**, with zero context or setup:

**Prompt 1:**
```
Add a drill list page that shows practice drills with their status.
```

**Prompt 2:**
```
Add the ability to create a new drill.
```

**Prompt 3:**
```
Add filters so coaches can filter drills by status.
```

After each prompt, pause and look at what was built. **Fill in this table honestly:**

| Prompt | What the agent assumed without asking | What you'd have done differently |
|--------|--------------------------------------|----------------------------------|
| Drill list | | |
| Create drill | | |
| Filters | | |

### 🤔 What You Probably Found

The agent made real decisions you never made:

- **Data storage:** localStorage? useState? Hardcoded array? It picked one.
- **What a "drill" is:** Did it give it a type? A duration? An assigned player? It invented a data model.
- **The UI pattern:** Modal? Inline form? New page? It chose without asking.
- **Filter 3 vs. list 1:** The filter UI probably doesn't match the design from prompt 1 — the agent had no memory of what it built before.

None of these are wrong choices. They're just *not your choices*. And every undocumented decision is a future inconsistency waiting to bite you.

**Before moving on:** Write down the 3 most surprising things the agent built. You'll revisit these after Part 2.

---

## Part 2 — The Spec Session 📋 (20 min)

Fresh start. Same feature — different approach. This time you spec before you prompt.

```bash
npx create-next-app@latest playbook-spec --typescript --tailwind --app --no-src-dir
cd playbook-spec
```

### Step 1: Write a Mini Constitution (5 min)

Create `CONSTITUTION.md` at the project root:

```markdown
# PlayBook Mini — Constitution

## Mission
A drill tracker for rec league sports coaches. 
Coaches create and assign practice drills. Players see what's assigned to them.

## Tech Stack
- Framework: Next.js 14 App Router
- State: React useState (no DB — this is an exercise)
- Styling: Tailwind CSS
- Language: TypeScript strict mode

## Architecture
- Data: in-memory array of drills (no persistence for this exercise)
- Pages use server components — no client-side fetch for page data
- Why: keeps scope small and consistent for a learning exercise

## Domain Vocabulary (use these terms exactly — no synonyms)
- Drill: a practice exercise or task
- Player: a roster member
- Coach: the person managing the team
- Status: planned | active | done (lowercase, always these three)

## Drill Data Model
A drill has exactly:
  id: string
  title: string (3–80 chars)
  type: 'conditioning' | 'technique' | 'scrimmage' | 'film-study'
  status: 'planned' | 'active' | 'done'
  assignedTo: string | null  (player name, optional)

No other fields in this exercise.

## Scope (this exercise only)
- Drill list page with status badges
- Create drill form
- Filter by status (URL params)
NOT in scope: editing, deleting, auth, a real database
```

### Step 2: Write a Feature Spec (5 min)

Create `specs/drill-list.md`:

```markdown
# Feature: Drill List with Filters

## Summary
A page at /drills showing all practice drills, filterable by status via URL params.

## Data
Drills loaded from an in-memory array in lib/drills.ts.
Include 4 sample drills covering all statuses and types on first load.

## UI Behavior
- Route: /drills
- Each drill shows: title, type badge, status badge, assigned player (or "Unassigned")
- Status badge colors: planned=gray, active=blue, done=green
- Type badge colors: conditioning=orange, technique=purple, scrimmage=red, film-study=yellow
- Filter bar at top: "All | Planned | Active | Done"
- Active filter: highlighted with border
- Filter state: URL param — /drills?status=active
- Empty filtered state: "No drills with this status. Time to design some plays! 🏈"

## Acceptance Criteria
- [ ] All drills shown by default (no ?status param)
- [ ] Filter buttons update URL param without full page reload
- [ ] Status and type badges render with correct colors
- [ ] Empty state shown with correct message when filter returns nothing
- [ ] "Unassigned" shown when assignedTo is null
- [ ] No TypeScript any types
```

### Step 3: Run the Spec-Driven Session (10 min)

Open your agent with this prompt:

```
Read CONSTITUTION.md before writing any code.

I want to implement the feature described in specs/drill-list.md.

Before writing any code:
1. Confirm you've read both documents
2. Give me a brief implementation plan — which files you'll create or modify and why
3. Flag any ambiguity in the spec

Wait for my approval before implementing anything.
```

**Review the plan.** Does it match what you specced? Is there anything surprising? Approve it, then let the agent implement.

After implementation, validate:

```
Validate the implementation against the acceptance criteria in specs/drill-list.md.
For each criterion, state: PASS, FAIL, or UNTESTABLE.
```

---

## Part 3 — The Comparison 🏆 (5 min)

Put the two sessions side by side:

| | 🎲 Vibe Session | 📋 Spec Session |
|--|----------------|----------------|
| Data model | Agent invented it | You defined it in the constitution |
| UI pattern | Agent chose it | You specified it in the feature spec |
| Filter behavior | Agent guessed | You specced URL params explicitly |
| Domain vocabulary | Inconsistent | "drill," "status," "coach" used everywhere |
| Corrections needed | Several | Few or none |
| Plan before code | Never | Always |
| "Is it done?" | A feeling | A checklist |

**Go back to the 3 surprises you wrote down from Part 1.** Would any of them have happened in Part 2?

---

## What Just Happened 🧠

In Part 2, you ran a complete SDD workflow — abbreviated, but complete:

- **Constitution** → project-wide decisions (stack, data model, vocabulary, scope)
- **Feature spec** → feature-level decisions (data, UI, edge cases, acceptance criteria)
- **Plan phase** → agent reasoned before acting, surfaced ambiguities early
- **Implement phase** → agent built against your spec, not its defaults
- **Validate phase** → outcome measured against a checklist, not a vibe

The remaining modules of this course deepen each of these steps and apply them to building a **real, deployed, full-stack application** — PlayBook, a sports team manager for rec leagues, with a Next.js website and a REST API.

---

## Before Moving On

Save your `specs/drill-list.md`. In Module 03, you'll rewrite it using the full six-section feature spec format and feel how much more precise it gets.

---

## 🔧 Setup Reference

| Tool | Purpose | Guide |
|------|---------|-------|
| [Claude Code](https://claude.ai/code) | Primary AI coding agent | [Quickstart](https://docs.anthropic.com/en/docs/claude-code/quickstart) |
| [VS Code](https://code.visualstudio.com/) | Editor | [Download](https://code.visualstudio.com/Download) |
| [Node.js 20 LTS](https://nodejs.org/) | Runtime | [Download](https://nodejs.org/en/download) or via [nvm](https://github.com/nvm-sh/nvm) |
| [Git](https://git-scm.com/) | Version control | [Install guide](https://git-scm.com/book/en/v2/Getting-Started-Installing-Git) |
| [Cursor](https://cursor.so) | AI-native editor alternative | [Download](https://cursor.so) |

---

## Navigation

**↑ [Course Home](../README.md)**  
**Next → [Module 01: Why Specs Beat Vibes](../01-foundations/README.md)**
