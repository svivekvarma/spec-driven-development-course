# 🧠 Spec-Driven Development with AI Coding Agents

![PlayBook Banner](./assets/banner.png)

### Stop vibing. Start speccing.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Stars](https://img.shields.io/github/stars/svivekvarma/spec-driven-development-course?style=social)](.)

> A hands-on, zero-to-hero course for developers who want to move beyond
> "throw a prompt and pray" into intentional, maintainable AI-assisted development.

---

## 🤔 What Problem Does This Solve?

You've used AI coding assistants. You know the drill:

1. Type a vague prompt
2. Get 200 lines of code that *almost* works
3. Spend 2x the time fixing what the agent got wrong
4. Lose track of which decisions the agent made vs. you made
5. Start the next feature and watch the agent contradict the last one

**This is not an AI problem. It's a communication problem.**

Agents don't fail because they're bad — they fail because we don't give them enough precision. **Spec-Driven Development (SDD)** is the discipline of specifying *what* to build before asking an agent to build it, then using structured workflows to plan, implement, and validate each feature.

The result: less rework, more consistency, code you actually understand.

---

## 👤 Who This Is For

You're a developer who:
- ✅ Knows how to code (any language, any framework)
- ✅ Has used an AI coding agent (Claude, Copilot, Cursor) at least a few times
- ✅ Has felt the frustration of vibe coding — surprises, inconsistencies, rework
- ❌ Has **never** worked spec-first with an AI agent

You don't need to know Next.js upfront — the capstone teaches you what you need as you go.

---

## 🎯 What You'll Learn

By the end of this course, you'll be able to:

- ✅ Write a **Project Constitution** that keeps an AI agent aligned across every session
- ✅ Write **Feature Specs** that eliminate guessing and reduce rework
- ✅ Run the **Plan → Implement → Validate cycle** for reliable feature delivery
- ✅ Spec both **a REST API and a website** — separately and precisely
- ✅ **Reverse-spec legacy code** before modernizing it
- ✅ Build **reusable Agent Skills** that encode your workflow for the whole team
- ✅ Ship a **deployed full-stack app** built entirely spec-first

---

## 🏈 The Running Scenario: PlayBook

Every module uses **PlayBook** — a sports team manager for rec leagues — as a consistent example. Coaches manage their roster, schedule drills, and coordinate game-day logistics. The domain is instantly familiar to American audiences, the role hierarchy (Head Coach → Captain → Player) is natural, and the domain vocabulary (seasons, drills, roster) keeps examples vivid and specific.

The **capstone** is a full-stack build: a Next.js website + a real REST API (`/api/v1/`) with auth, a database, and Vercel deployment. You write the constitution first, spec every feature before building it, and end up with a deployed app and a `specs/` folder that documents every decision.

---

## 🗺️ Course Structure

Each module is in its own folder with a full lesson, real scenarios, and hands-on exercises.

| # | Module | Core Skill | Time |
|---|--------|-----------|------|
| [00](./00-getting-started/) | 🚀 **Getting Started** | Your first spec session — the before/after that makes everything click | ~45 min |
| [01](./01-foundations/) | 🏗️ **Foundations** | Why specs beat vibes; recognizing spec gaps | ~30 min |
| [02](./02-project-constitution/) | 📜 **Project Constitution** | Writing your project's founding document | ~45 min |
| [03](./03-design-system/) | 🎨 **Design System** | Speccing your visual identity before writing any UI code | ~30 min |
| [04](./04-feature-specs/) | 📋 **Feature Specs** | Specifying features precisely — UI, API, and visual design | ~45 min |
| [05](./05-plan-implement-validate/) | 🔄 **Plan → Test → Implement → Validate** | The core SDD loop with TDD built in | ~60 min |
| [06](./06-legacy-modernization/) | 🏚️ **Legacy Modernization** | Reverse-speccing existing code before changing it | ~45 min |
| [07](./07-agent-skills/) | 🤖 **Agent Skills** | Building portable, reusable workflows | ~45 min |
| [08](./08-capstone/) | 🏆 **Capstone** | Full-stack Next.js app with website + REST API, built spec-first | Self-paced |

**Total:** ~6 hours of guided content + capstone project

---

## 🚀 Getting Started

### Before You Start — Tools & Cost

> 📋 **[Read TOOLS-AND-COSTS.md](./TOOLS-AND-COSTS.md) first.**

TL;DR: Everything is free or free-tier eligible. The only variable cost is the AI coding agent ($0–$20/mo depending on which you choose). No credit card surprises.

### Clone and Start

```bash
git clone https://github.com/svivekvarma/spec-driven-development-course.git
cd spec-driven-development-course
```

Open [`00-getting-started/README.md`](./00-getting-started/README.md) — that's where you begin.

---

## 📁 What's in This Repo

```
spec-driven-development-course/
│
├── 📖 README.md                    ← You are here
│
├── 00-getting-started/             ← Before/after experiment — feel the difference
├── 01-foundations/                 ← Why specs beat vibes
├── 02-project-constitution/        ← Write your founding document
├── 03-design-system/               ← Spec your visual identity before writing UI code
├── 04-feature-specs/               ← Feature-level precision (UI, API, visual design)
├── 05-plan-implement-validate/     ← The core SDD loop with TDD built in
├── 06-legacy-modernization/        ← Spec before you rewrite
├── 07-agent-skills/                ← Portable workflows
├── 08-capstone/                    ← Build PlayBook (full-stack, spec-first)
│
├── playbook-starter/               ← 🚧 Starter template — scaffolding done, features for you to build
│   ├── CONSTITUTION.md             ←    Partially filled — complete it before writing any code
│   ├── prisma/schema.prisma        ←    Full data model already written
│   ├── lib/                        ←    auth, api helpers, constants ready — db/ and actions/ empty
│   └── specs/                      ←    Empty — you write these
│
├── playbook-reference/             ← 🏆 Complete reference implementation (answer key)
│   ├── CONSTITUTION.md             ←    The founding document — read this first
│   ├── specs/                      ←    All feature specs with [AUTO]/[MANUAL] tags
│   ├── prisma/schema.prisma        ←    Full data model
│   ├── app/api/v1/                 ←    REST API (teams, seasons, drills, roster)
│   ├── app/(dashboard)/            ←    Website pages (Next.js App Router)
│   ├── components/                 ←    All UI components
│   ├── lib/                        ←    db/, actions/, auth, validations
│   └── tests/                      ←    Vitest integration test suites
│
├── templates/
│   ├── constitution.md             ← 📜 Copy → fill in → use
│   ├── feature-spec.md             ← 📋 Copy → fill in → use
│   ├── agent-skill.md              ← 🤖 Copy → fill in → use
│   └── piv-checklist.md            ← ✅ Use for every feature
│
├── skills/                         ← ⚡ Ready-to-use agent skills (paste and run)
│   ├── feature-spec-writer.md      ←    Interview → complete 7-section spec
│   ├── ptiv-runner.md              ←    Plan → Test → Implement → Validate, end-to-end
│   ├── reverse-spec.md             ←    Document legacy code before changing it
│   ├── api-contract-audit.md       ←    Verify implementation matches spec before merging
│   └── security-review.md         ←    Auth, injection, XSS, data exposure checks
│
└── prototypes/                     ← 🖼️ Static HTML previews (generated per feature, not committed)
```

---

## 🚧 Starter Template + 🏆 Reference Implementation

**[`playbook-starter/`](./playbook-starter/)** is your launchpad for the capstone. All infrastructure is set up — auth, DB, layout, lib helpers, shadcn/ui — but no features are implemented. You build each one spec-first.

> **Setup:** `cd playbook-starter && npm install` → copy `.env.example` → fill in Supabase + Clerk credentials → `npm run db:push && npm run dev`

**[`playbook-reference/`](./playbook-reference/)** is a complete, production-ready build of PlayBook — the app you build in the capstone — written entirely spec-first.

Use it as an **answer key**: compare your implementation against it, unstick yourself when you're blocked, or fork it as a starting point for your own projects.

| What's inside | Detail |
|---------------|--------|
| `CONSTITUTION.md` | The founding document — start here |
| `specs/` | Feature specs with `[AUTO]`/`[MANUAL]` acceptance criteria |
| `prisma/schema.prisma` | Full data model (Team, Season, Drill, Roster) |
| `app/api/v1/` | REST API — teams, seasons, drills, roster (full CRUD + auth) |
| `app/(dashboard)/` | Next.js website — dashboard, teams, seasons, drill list with filters |
| `components/` | 33 components — sidebar, drill cards, filter bar, all Sheet forms |
| `lib/` | db queries, server actions, Zod validations, auth helpers |
| `tests/` | 5 Vitest test suites, 50+ cases covering auth, RBAC, validation |

> **Setup:** `cd playbook-reference && npm install` → copy `.env.example` → fill in Supabase + Clerk credentials → `npm run db:push && npm run dev`

---

## 🛠️ Templates (Use These Now)

Don't wait until you finish the course. These templates work on any project immediately:

| Template | Use When | Link |
|----------|----------|------|
| 📜 Constitution | Starting any new project | [constitution.md](./templates/constitution.md) |
| 📋 Feature Spec | Before building any feature | [feature-spec.md](./templates/feature-spec.md) |
| 🤖 Agent Skill | Automating a repeating workflow | [agent-skill.md](./templates/agent-skill.md) |
| ✅ PTIV Checklist | Running any feature through Plan → Test → Implement → Validate | [piv-checklist.md](./templates/piv-checklist.md) |

---

## ⚡ Skills (Run These Anytime)

Pre-built agent skills — copy the example prompt from any skill file and paste it into Claude Code, Copilot, or Cursor:

| Skill | Use When | File |
|-------|----------|------|
| Feature Spec Writer | Starting any new feature | [skills/feature-spec-writer.md](./skills/feature-spec-writer.md) |
| PTIV Cycle Runner | Implementing a fully specced feature | [skills/ptiv-runner.md](./skills/ptiv-runner.md) |
| Reverse Spec | Documenting legacy code before changing it | [skills/reverse-spec.md](./skills/reverse-spec.md) |
| API Contract Audit | Verifying implementation matches spec | [skills/api-contract-audit.md](./skills/api-contract-audit.md) |
| Security Review | Checking auth, injection, and data exposure | [skills/security-review.md](./skills/security-review.md) |

See [`skills/README.md`](./skills/README.md) for how to wire these into your workflow.

---

## ⚡ Quick Wins (Do These Today)

Even before finishing the course, these three habits immediately improve AI-assisted development:

**1. Read the constitution first** — start every agent session with:
```
Read CONSTITUTION.md before doing anything.
If a request contradicts it, tell me before proceeding.
```

**2. Plan before implement** — never say "build this" without first saying:
```
Read the spec. Give me an implementation plan. No code yet.
```

**3. Validate against criteria** — after every feature:
```
Validate against the acceptance criteria in the spec.
Mark each: PASS, FAIL, or UNTESTABLE.
```

---

## 📚 Reference & Further Reading

| Resource | Link |
|----------|------|
| Original DeepLearning.AI SDD Course | [deeplearning.ai](https://www.deeplearning.ai/short-courses/spec-driven-development-with-coding-agents/) |
| Claude Code Docs | [docs.anthropic.com](https://docs.anthropic.com/en/docs/claude-code) |
| Shape Up by Basecamp | [basecamp.com/shapeup](https://basecamp.com/shapeup) |
| Architecture Decision Records | [adr.github.io](https://adr.github.io/) |

---

## 🤝 Contributing

Found a bug? Have a better scenario? Want to add a module? See [CONTRIBUTING.md](./CONTRIBUTING.md).

---

## 📝 License

MIT — use it, remix it, teach it, blog about it. Attribution appreciated.

---

> Built by [Vivek Varma](https://github.com/svivekvarma) · Inspired by the [DeepLearning.AI course](https://www.deeplearning.ai/short-courses/spec-driven-development-with-coding-agents/) by Paul Everitt

*If this helped you, star the repo ⭐ — it helps other developers find it.*
