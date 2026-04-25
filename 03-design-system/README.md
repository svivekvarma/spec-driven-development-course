# Module 03 — Design System 🎨

> "An agent with no design spec will pick colors, fonts, and layouts for you. It will be fine. It will also be completely different from what you imagined."

---

## What Is a Design System Spec?

A design system spec is the visual layer of your constitution. It defines:

- **Color palette** — your brand colors, semantic colors (success, error, warning), and the tokens that wire them into Tailwind
- **Typography** — which fonts, which weights, at which sizes
- **Layout** — nav pattern, max width, mobile behavior
- **Component library** — which UI kit, which variant, what's customized
- **Interaction patterns** — how things open (slide-over vs. modal), how errors appear (toast vs. inline), how loading states behave

Without it, an agent will make all of these decisions for you — silently, inconsistently, and usually differently in every feature.

---

## Why Design Belongs in the Constitution

The constitution already covers tech stack, architecture, and domain vocabulary. Design is the same category of decision: project-wide, reusable, and invisible to the agent unless you write it down.

**What happens without a design spec:**

| Feature | Agent's choice |
|---------|---------------|
| Drill list | Uses blue badges |
| Season detail | Uses green badges |
| Roster page | Uses gray badges |
| "Done" status | Three different shades of the same color |

Six features in, you have a style jungle. Fixing it takes longer than speccing it would have.

**What happens with a design spec:**

> "Status badges: planned=slate, active=amber, done=emerald. Always use these Tailwind tokens — `bg-slate-100 text-slate-700`, `bg-amber-100 text-amber-700`, `bg-emerald-100 text-emerald-700`. Never substitute."

One line in the constitution. Zero drift across all features.

---

## The PlayBook Design System 🏈

Here's the design system for PlayBook — use it as a template for your own project.

### Core Decisions

**Feeling:** Athletic. Focused. Coaches want data fast — this isn't a consumer app with soft gradients. It's a command center for game day.

**Primary user context:** Coaches often use this standing on a sideline, one hand free, in bright sunlight. Design for legibility at a glance.

---

### Color Palette

| Token | Tailwind | Hex | Used For |
|-------|---------|-----|---------|
| `primary` | `slate-900` | `#0F172A` | Sidebar background, nav, page headers |
| `primary-foreground` | `slate-50` | `#F8FAFC` | Text and icons on dark backgrounds |
| `accent` | `amber-500` | `#F59E0B` | CTAs, active filter highlights, "Add" buttons |
| `accent-foreground` | `amber-950` | `#451A03` | Text on amber backgrounds |
| `status-planned` | `slate-100 / slate-700` | — | "Planned" drill status badge |
| `status-active` | `amber-100 / amber-700` | — | "Active" drill status badge |
| `status-done` | `emerald-100 / emerald-700` | — | "Done" drill status badge |
| `destructive` | `red-600` | `#DC2626` | Delete buttons, error messages |
| `background` | `slate-50` | `#F8FAFC` | Main content background |
| `muted` | `slate-400` | `#94A3B8` | Secondary text, placeholders, borders |

**Rule for the agent:** Never use generic colors like `blue-500` or `purple-400` for UI elements. Always use the tokens above. If a new semantic color is needed, add it to this section first.

---

### Typography

**Font:** Inter (loaded via `next/font/google` — self-hosted, no external request at render)

| Role | Class | Used For |
|------|-------|---------|
| Page title | `text-2xl font-bold` | Season name, page H1 |
| Section heading | `text-lg font-semibold` | Card headers, section titles |
| Body | `text-sm font-normal` | Table rows, form labels |
| Supporting text | `text-xs text-muted-foreground` | Timestamps, helper text |
| Mono | `font-mono text-xs` | IDs, codes, debug info |

**Rule for the agent:** Never import a font other than Inter. Never use `font-serif` anywhere in this project.

---

### Layout

**Desktop:** Fixed dark sidebar (width: 240px) + scrollable main content area. Sidebar always visible above 1024px.

**Mobile:** Bottom tab navigation. Sidebar hidden below 1024px. Tap targets minimum 44×44px.

**Max content width:** 1200px (`max-w-screen-xl mx-auto px-4`).

**Breakpoint strategy:** Mobile-first. Style for mobile, override at `lg:` (1024px).

```
Mobile  (< 640px)  : bottom tabs, stacked layout, full-width cards
Tablet  (640–1023) : bottom tabs, 2-column grid where applicable
Desktop (≥ 1024px) : fixed sidebar, content in main area
```

**Rule for the agent:** All new pages must work at 375px width. Never use `overflow-hidden` on the body. Never hard-code pixel widths on content elements.

---

### Component Library

**Library:** shadcn/ui — **new-york** variant  
**Icons:** `lucide-react` (ships with shadcn/ui — no additional icon library)

**Which components are pre-installed (do not re-implement these):**

| Component | Used For |
|-----------|---------|
| `Button` | All buttons — use `variant` prop |
| `Badge` | Status labels, type labels |
| `Card` | Drill cards, team cards |
| `Dialog` | Confirmation dialogs only |
| `Sheet` | Slide-over panels (Add/Edit forms) |
| `Select` | Dropdowns |
| `Input`, `Textarea` | Form fields |
| `Separator` | Section dividers |
| `Skeleton` | Loading states |
| `Toast` | Success/error feedback (via `useToast`) |
| `DropdownMenu` | Action menus (three-dot menus) |

**Rule for the agent:** Never install a UI component library other than shadcn/ui. If a needed component isn't in the list above, install it with `npx shadcn@latest add [component]` — do not build it from scratch.

---

### Interaction Patterns

These apply project-wide. Feature specs reference them by name — agents must follow them exactly.

| Pattern | Behavior |
|---------|---------|
| **Create form** | Opens in a Sheet (slide-over from right). Stays open until success or explicit close. |
| **Edit form** | Same Sheet, pre-filled with current values. |
| **Destructive action** | Inline confirmation (not a Dialog). Click "Delete" → button changes to "Are you sure?" + "Yes, delete" + "Cancel". Dialog only for bulk delete. |
| **Success feedback** | Toast notification (bottom-right, 4s, auto-dismiss). |
| **Error feedback** | Inline below the field (validation), Toast (network/server errors). |
| **Loading state** | Skeleton on first load. Spinner + disabled button on form submit. |
| **Empty state** | Centered in the content area, icon + message + CTA button. Never just blank. |

---

## Putting Design in Your Constitution

Add a **Design System** section to `CONSTITUTION.md` — after Tech Stack, before Architecture Decisions. That placement is intentional: tech and design are both "before any code" decisions.

```markdown
## Design System

Colors: dark athletic feel with amber accent
- nav/primary:    slate-900  (#0F172A)
- accent/CTA:     amber-500  (#F59E0B)
- status-planned: slate-100/slate-700
- status-active:  amber-100/amber-700
- status-done:    emerald-100/emerald-700
- destructive:    red-600

Typography: Inter (next/font/google), mobile-first sizes
Layout: dark sidebar (240px) on desktop, bottom tabs on mobile
Max width: 1200px
Component library: shadcn/ui (new-york variant)
Icons: lucide-react only
```

Short and specific is better than verbose and vague. A six-line design system that gets followed is better than a twenty-page one that doesn't.

---

## Adding Visual Design to Feature Specs

Feature specs already have a "UI Behavior" section. Extend it with a **Visual Design** subsection for each feature:

```markdown
## UI Behavior

### Visual Design
- Layout: full-width list with left-aligned drill cards (no grid — single column on mobile)
- Status badge: use `<Badge variant="outline">` with token class from design system
- Type badge: colored — conditioning=orange, technique=purple, scrimmage=red, film-study=yellow
- "Add Drill" button: `<Button variant="default">` — amber fill, top-right of list header
- Slide-over: `<Sheet>` from right, 480px wide on desktop, full-width on mobile
- Empty state: centered, `ListX` icon (lucide), text "No drills yet. Time to draw up some plays! 🏈"
```

This adds ~5 lines to each feature spec. In return: the agent never guesses which button variant to use, which icon to pick, or how wide to make the slide-over.

---

## Design Validation — See It Before You Build It

Writing a Visual Design subsection in your feature spec is step one. Step two is confirming the spec produces what you actually imagined — before you commit to a full implementation.

The workflow: write the spec → ask Claude Code to generate a static HTML prototype → open it in your browser → iterate on the spec until the prototype matches your intent → only then run the PTIV cycle.

This takes 10–15 minutes and catches layout surprises that would otherwise surface only after hours of real implementation.

---

### The Prototype Prompt

After writing your feature spec (including the Visual Design subsection), run this in Claude Code:

```
Read CONSTITUTION.md and specs/[feature-name].md.

Generate a static HTML prototype at prototypes/[feature-name].html showing:
- [screen state 1 — e.g., the drill list with 3 sample drills]
- [screen state 2 — e.g., the "Add Drill" slide-over panel open]

Rules:
- Load Tailwind CSS from CDN — no build step
- Use the exact color tokens from CONSTITUTION.md (slate-900 sidebar, amber-500 accent, etc.)
- No JavaScript — static layout only, no interactions
- This is a design preview, not production code — use placeholder text and fake data

Open the file at prototypes/[feature-name].html when done.
```

That's it. Claude Code generates the file, opens it in the browser, and you see the layout.

---

### PlayBook Example: Add Drill Slide-Over

Here's the actual prompt for the Add Drill feature:

```
Read CONSTITUTION.md and specs/add-drill.md.

Generate a static HTML prototype at prototypes/add-drill.html showing:
1. The drill list page — dark sidebar on the left, content area on the right.
   Show 3 drills: one planned (slate badge), one active (amber badge), one done (emerald badge).
   "Add Drill" button top-right, amber background.

2. The slide-over panel open from the right (480px wide).
   Show all 5 fields: Title, Type (segmented control), Duration, Notes, Assign To.
   "Add Drill" submit button at the bottom of the panel, amber fill.

Rules:
- Load Tailwind CSS from CDN — no build step
- Match the slate-900 sidebar, amber-500 accent, Inter font from CONSTITUTION.md
- No JavaScript — static layout only
- Use placeholder text and fake drill names
```

---

### What to Look For

When the prototype opens, check these specifically — they're what text specs can't fully communicate:

| Check | Question to ask |
|-------|----------------|
| Sidebar proportion | Does 240px feel right or cramped at your screen width? |
| Badge readability | Are the slate/amber/emerald badges clearly distinguishable? |
| Slide-over width | Does 480px leave enough list visible behind it? |
| Button placement | Is "Add Drill" (top-right) obvious without being intrusive? |
| Mobile feel | Resize to 375px — does it stack naturally or break? |
| Empty state | If you mentally remove the 3 drills, is there enough visual guidance? |

---

### Iterating on the Spec

If something looks wrong in the prototype, update the **spec** — not the prototype. The prototype is disposable. The spec is the source of truth.

Example: you open the prototype and the slide-over feels too wide — it covers most of the list on a 13-inch laptop.

**Wrong fix:** edit the prototype HTML directly.  
**Right fix:** update the spec:

```markdown
### Visual Design
- Slide-over: `<Sheet>` from right — **380px wide on desktop** (was 480px), full-width on mobile
```

Then re-run the prototype prompt. The agent regenerates it against the updated spec. When the prototype matches your intent, the spec is ready for PTIV.

---

### When to Skip the Prototype

Not every feature needs one. Skip it when:

- The screen is a minor change to an existing layout (adding a field to an existing form)
- The feature has no new layout — only logic changes (a new API endpoint, a background job)
- You've built the same pattern before in this project (second drill filter looks like the first)

Run a prototype when:
- It's a new page or major new layout pattern
- You're introducing a component you haven't used before (first Sheet, first complex table)
- The feature is prominent enough that a layout surprise would require significant rework

---

## Using the Agent as a Design Collaborator

You don't need to make every design decision alone. Use the agent to help spec the design system:

```
I'm building PlayBook — a sports team management app for rec league coaches.
It uses Next.js 14, Tailwind CSS, and shadcn/ui (new-york variant).

Coaches use this app standing on a sideline. Think: fast, legible, 
athletic-feeling UI. Dark sidebar, amber accents.

Help me spec a design system. Ask me 5 questions, 
then produce the design system section for my CONSTITUTION.md.
```

Let the agent propose colors and layouts. Push back on anything that doesn't feel right. The session should take 10–15 minutes and produce decisions you can lock in the constitution.

---

## Exercises

### Exercise 3.1 — Design Your Constitution

Using the constitution you wrote in Exercise 2.1 (or start fresh), add a Design System section.

Answer these questions in your spec:
1. What's the one-word "feel" of the app? (Athletic? Clinical? Playful? Corporate?)
2. What's the primary user context? (Desktop at a desk? Mobile on the go? Both?)
3. What's your accent color? (What does it represent about the product?)
4. Which shadcn/ui variant? (default or new-york — pick one)
5. Sheet or Dialog for create forms? Why?

Write these decisions as rules for the agent: not just "use amber" but "use amber-500 for all CTAs — never substitute."

---

### Exercise 3.2 — Spot the Design Drift

Here's a sprint retrospective from a team that skipped a design system:

> "Sprint 3 review: the roster page uses `blue-600` buttons. The drills page uses `indigo-500`. The season page uses shadcn's default which is `zinc-900`. The mobile nav looks completely different from desktop. Nobody planned this — the agent just made choices."

Write the 4 constitution rules that would have prevented each inconsistency.

---

### Exercise 3.3 — Add Visual Design to a Feature Spec

Take the "Add Drill to Season" spec from Module 04 (Feature Specs). It has a UI Behavior section that describes interactions but no visual design.

Add a **Visual Design** subsection that specifies:
- Which shadcn/ui components to use
- The exact badge styling for status and drill type
- The slide-over width at mobile and desktop
- The empty state icon and message
- The button variant for "Add Drill"

Keep it to under 10 lines. Precise, not exhaustive.

---

### Exercise 3.4 — Interaction Pattern Audit

Review the interaction patterns table above. For each of these scenarios, write the correct behavior following PlayBook's patterns:

1. A coach tries to delete a drill that has a player assigned to it
2. A coach submits the "Add Drill" form with an empty title
3. The network fails during a drill status update
4. A coach opens a drill list page that has no drills yet

Each answer should reference the exact pattern by name ("inline confirmation," "Toast," "Skeleton," etc.).

---

### Exercise 3.5 — Generate and Iterate a Prototype

Take the feature spec you wrote in Exercise 3.3 (visual design subsection added). Now run the design validation workflow:

**Step 1:** Write the prototype prompt — specify exactly which 2 screen states Claude Code should render. Be specific: which drills appear, which panel is open, which badges are visible.

**Step 2:** Run it. Open `prototypes/[feature].html` in your browser.

**Step 3:** Check the following and note any mismatch vs. your expectation:
- Are the badge colors what you imagined?
- Does the slide-over width feel right at your screen size?
- Resize to 375px — does anything break?
- Is the empty state visible and clear enough?

**Step 4:** For every mismatch, update the **spec** — not the HTML. Re-run the prototype prompt. Repeat until the prototype matches your intent.

**Step 5:** Count how many spec changes you made. These are decisions that would have surfaced as rework after implementation without this step.

---

## Key Takeaways

- A design system in your constitution prevents style drift across every feature
- Six specific rules beat a twenty-page style guide — the agent follows rules, not guidance
- Visual design belongs in both the constitution (system-wide tokens) and feature specs (component choices per screen)
- Interaction patterns — how things open, close, and fail — are design decisions too
- Use the agent to help spec the design system; you make the final calls

---

## 📚 Resources & Setup

### Design Tools
| Tool | Use | Link |
|------|-----|------|
| [shadcn/ui Themes](https://ui.shadcn.com/themes) | Visual theme picker for your Tailwind tokens | [ui.shadcn.com/themes](https://ui.shadcn.com/themes) |
| [Tailwind Color Palette](https://tailwindcss.com/docs/customizing-colors) | All Tailwind colors with hex values | [tailwindcss.com/docs](https://tailwindcss.com/docs/customizing-colors) |
| [Lucide Icons](https://lucide.dev/) | Browse all icons in lucide-react | [lucide.dev](https://lucide.dev/) |
| [Realtime Colors](https://www.realtimecolors.com/) | Test color palettes live on a UI | [realtimecolors.com](https://www.realtimecolors.com/) |
| [Coolors](https://coolors.co/) | Generate and lock color palettes | [coolors.co](https://coolors.co/) |

### Reference Reading
- [Design Tokens W3C Spec](https://www.w3.org/community/design-tokens/) — The formal spec behind design token conventions
- [shadcn/ui theming guide](https://ui.shadcn.com/docs/theming) — How to customize shadcn's CSS variables
- [Atomic Design by Brad Frost](https://atomicdesign.bradfrost.com/) — The theory behind component-first design systems

---

## Navigation

**← [Module 02: Project Constitution](../02-project-constitution/README.md)**  
**Next → [Module 04: Feature Specs](../04-feature-specs/README.md)**
