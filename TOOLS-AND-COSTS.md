# 🛠️ Tools & Costs

> Read this before you start. No surprises.

Everything you need to complete this course is either **free** or available on a **free tier**. The only real cost is the AI coding agent — and even that has free options.

---

## The Short Version

| Category | Cost to Complete This Course |
|----------|------------------------------|
| Infrastructure (Supabase, Clerk, Vercel) | **$0** — free tiers are sufficient |
| Frameworks & libraries | **$0** — all open source |
| AI coding agent | **$0–$20/mo** depending on which agent you choose |
| **Total** | **$0 if you use free agent tiers** |

---

## AI Coding Agents

This is the only category where cost varies. Pick one:

| Agent | Free Tier | Paid | Recommended For |
|-------|-----------|------|-----------------|
| [Claude Code](https://claude.ai/code) | No free tier — requires Claude subscription | ~$20/mo (Claude Pro) | Best experience for this course. Used in all examples. |
| [Cursor](https://cursor.so) | ✅ 2,000 completions/mo + limited chat | $20/mo (Pro) | Good free tier to start. Upgrade if you hit limits. |
| [GitHub Copilot](https://github.com/features/copilot) | ✅ Free in VS Code (limited) | $10/mo (Individual) | Already free if you're a student or open source maintainer. |
| [JetBrains AI](https://www.jetbrains.com/ai/) | ✅ Limited free tier | $10/mo (AI Pro) | Best if you're already on a JetBrains IDE. |

**Our recommendation:** Start with Cursor's free tier or GitHub Copilot's free VS Code tier. If you want the experience closest to what this course was built with, use Claude Code (Claude Pro).

---

## Infrastructure Services

All used in the capstone project (Module 07). All free tier is sufficient.

### Supabase (Database)
- **Free tier:** 2 projects, 500MB database storage, 50,000 monthly active users
- **Paid:** $25/month (Pro)
- **Sufficient for course:** ✅ Yes
- **⚠️ Important gotcha:** Free projects **pause after 7 days of inactivity**. If you come back to your project after a week and the database seems unresponsive, just wait 20–30 seconds — it's waking up. Your data is safe. Nothing is lost.
- **Sign up:** [supabase.com](https://supabase.com)

---

### Clerk (Authentication)
- **Free tier:** 10,000 monthly active users, all features included (social login, MFA, user management)
- **Paid:** $25/month (Pro) + usage above 10k MAU
- **Sufficient for course:** ✅ Yes — 10k MAU is enormous for a learning project
- **Sign up:** [clerk.com](https://clerk.com)

---

### Vercel (Deployment)
- **Free tier (Hobby):** Unlimited personal projects, 100GB bandwidth/month, serverless functions, automatic HTTPS
- **Paid:** $20/month per member (Pro team)
- **Sufficient for course:** ✅ Yes — the Hobby tier covers everything in the capstone
- **Note:** The Hobby tier is for non-commercial use. If you deploy something commercial later, upgrade.
- **Sign up:** [vercel.com](https://vercel.com)

---

## Open Source Tools (Always Free)

No accounts needed. No limits. No surprises.

| Tool | What It Does | License |
|------|-------------|---------|
| [Next.js 14](https://nextjs.org/) | React framework (website + API) | MIT |
| [Prisma 5](https://www.prisma.io/) | TypeScript ORM | Apache 2.0 |
| [Tailwind CSS](https://tailwindcss.com/) | Utility-first styling | MIT |
| [shadcn/ui](https://ui.shadcn.com/) | Component library | MIT |
| [Vitest](https://vitest.dev/) | Fast unit/integration test runner | MIT |
| [supertest](https://github.com/ladjs/supertest) | HTTP assertions for API tests | MIT |
| [Node.js 20 LTS](https://nodejs.org/) | JavaScript runtime | MIT |
| [Git](https://git-scm.com/) | Version control | GPL-2.0 |
| [VS Code](https://code.visualstudio.com/) | Code editor | MIT |
| [Bruno](https://www.usebruno.com/) | API client (test your endpoints) | MIT |

---

## Editor Options

| Editor | Cost | AI Integration |
|--------|------|---------------|
| [VS Code](https://code.visualstudio.com/) | Free | GitHub Copilot, Claude (via extension), Codeium |
| [Cursor](https://cursor.so) | Free tier / $20/mo Pro | Built-in (Claude, GPT-4) |
| [JetBrains IDEs](https://www.jetbrains.com/) | Free community / $7–$22/mo | JetBrains AI, GitHub Copilot |
| [Zed](https://zed.dev/) | Free | GitHub Copilot, built-in AI |

---

## Estimated Setup Time

| Task | Time |
|------|------|
| Install Node.js + Git | 5 min |
| Set up VS Code / Cursor | 5 min |
| Sign up for Supabase | 5 min |
| Sign up for Clerk | 5 min |
| Sign up for Vercel | 5 min |
| Set up AI coding agent | 5–15 min |
| **Total before writing any code** | **~30–40 min** |

---

## Frequently Asked Questions

**Q: Can I complete the whole course without paying anything?**  
Yes. Use Cursor's free tier or GitHub Copilot's free VS Code tier for the AI agent. All infrastructure is free tier.

**Q: What happens if I exceed Supabase's free tier limits?**  
For a learning project, you won't. 500MB and 50k MAU is massive headroom for a capstone app.

**Q: Do I need a credit card to sign up for the free tiers?**  
- Supabase: No credit card required for free tier
- Clerk: No credit card required for free tier
- Vercel: No credit card required for Hobby tier

**Q: What if I want to keep the app running after the course?**  
The free tiers will keep it running indefinitely. The only thing to watch is Supabase's inactivity pause — if you visit your app at least once a week, the project stays active. Alternatively, upgrade to Supabase Pro ($25/mo) to disable pausing.

**Q: Is there a risk of unexpected charges?**  
No — all free tiers require you to explicitly upgrade to a paid plan. You won't be auto-charged. The services used here are known for generous, reliable free tiers.

---

## Before You Start Checklist

- [ ] Chose an AI coding agent (see table above)
- [ ] Signed up for [Supabase](https://supabase.com) (free)
- [ ] Signed up for [Clerk](https://clerk.com) (free)
- [ ] Signed up for [Vercel](https://vercel.com) (free)
- [ ] Installed [Node.js 20 LTS](https://nodejs.org/)
- [ ] Installed [Git](https://git-scm.com/)
- [ ] Installed [VS Code](https://code.visualstudio.com/) or another editor
- [ ] Ready to go — start with [Module 00](./00-getting-started/README.md) 🚀
