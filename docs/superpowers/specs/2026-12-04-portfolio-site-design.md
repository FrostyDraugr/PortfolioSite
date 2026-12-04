# Jens Sundqvist — Technical Designer Portfolio: Design

Date: 2026-12-04
Status: Draft, awaiting review

## 1. Goal

Replace the assignment WordPress site (jenssundqvist.wordpress.com) with a serious portfolio that gets Jens interviews for **Technical Designer** roles.

A recruiter who spends 60 seconds on the site should come away knowing:

1. Jens designs systems *and* builds them.
2. Jens has shipped games (Bard's Tale on Alexa, Pathfinder: Shardfall on mobile) and won a design award (ENnie Gold).
3. Jens is active right now (FantasyNation, Somatoform, own company).

### Success criteria

- Every project page states role, team, duration, engine, platform and status in a facts box above the fold.
- Every project page has a moving image (video loop or trailer) or, failing that, at least one diagram.
- The FantasyNation page shows design process: a system diagram, real telemetry and a problem → design → result story.
- Phone number and personal email are not published on the site.
- Pages load fast. Home page under 1.5 MB on first load. No layout shift from media.
- Works on phone widths (≥ 360 px) without horizontal scrolling.

### Out of scope (for now)

- Blog or devlog.
- Contact form backend.
- Custom domain (can be added later without rebuilding).
- Detailed Radiant Elusion write-up (pending permission from Somatoform).

## 2. Positioning and copy

- **Title:** Technical Designer · Luleå, Sweden
- **Headline:** "From tabletop campaigns to *generated worlds*."
- **Intro line:** "I design fun, readable and tunable systems in Unreal, Unity and custom engines. Shipped on smart speakers and mobile."
- **Award:** written "ENnie Award" in running text (official spelling). Displayed as: *ENnie Awards 2023 · Gold — Best Organized Play — Lead adventure designer and co-author, Under the Cover of Stars.*
- **Tone:** first person, plain and specific. Short sentences. Name the systems, not adjectives.
- **AI-assisted work:** FantasyNation is built with AI coding agents. The site says so openly, with design ownership credited to Jens (wording: open item O1).

## 3. Visual style

Dark and technical, with a light fantasy touch. Validated in mockup `home-style-v3` / `project-page-v2`.

| Token | Value |
|---|---|
| Background | `#0f0e0c` |
| Surface / Surface 2 | `#181613` / `#211e1a` |
| Line | `#2e2a24` |
| Text / Muted | `#ece6da` / `#a39a8b` |
| Accent (Ember) | `#e0a458`, text on accent `#1a1206` |
| Secondary (diagrams only) | sage `#8fb08a`, rust `#c9785b` |

- **Fonts:** Fraunces (headings, italic for emphasis words), Inter (body), JetBrains Mono (labels, facts box, metadata). Loaded from Google Fonts with `display=swap`.
- **Fantasy touches:** faint grain overlay (~6% opacity), warm radial glow behind the hero, an award card styled like a seal, ✦ ornament section dividers. Nothing else: no parchment, no textures behind body text.
- **Dark only.** A portfolio for game work reads naturally dark; no light theme in v1.

## 4. Technology

- **Astro** static site generator. No client-side framework; small vanilla scripts only (video play on hover/in view).
- **Content:** one Markdown/MDX file per project in `src/content/projects/`, validated by an Astro content collection schema (see §6).
- **Media:** images as AVIF/WebP via Astro's image pipeline; motion as short muted looping MP4 (H.264, ≤ 2 MB each, with poster frame) instead of GIFs. Trailers embedded from YouTube using a click-to-load facade (no YouTube script until clicked).
- **Hosting:** GitHub Pages, deployed by a GitHub Actions workflow on every push to `main`.
- **Repository:** new Git repo `portfolio` (location to be chosen by Jens).

## 5. Site structure

| Route | Content |
|---|---|
| `/` | Hero (title, headline, intro, CTAs "See projects" / "Download CV"), ENnie seal, **Now strip**, featured FantasyNation tile, project grid, footer |
| `/projects/fantasynation/` | Flagship page, 3 deep-dives |
| `/projects/<slug>/` | One page per older project |
| `/about/` | Bio, company, tabletop design, skills, education |
| `/cv.pdf` | Updated CV |

**Nav:** Projects · About · CV ↓ (CV link in accent colour).
**Footer:** © year, LinkedIn, email (dedicated address — open item O5).

### Now strip (home)

| Item | Text |
|---|---|
| FantasyNation | Solo nation sim, early alpha |
| Somatoform | On-call programmer, Radiant Elusion |
| Own company | Founder, since 2019 (name: open item O6) |

### Project grid (home), in order

1. Radiant Elusion — On-call programmer — Somatoform · PC · links to Steam and itch.io only — *ongoing* tag, no project page yet
2. Vaettir — Monster AI director — UE5 · C++ · 2023
3. Bard's Tale: Warlocks of Largefearn — Lead programmer, audio-only design — Alexa · JS · 2021 · shipped
4. Pathfinder: Shardfall — UI/UX — Unity · C# · 2022
5. Super Enucleation 3D PLUS — Lead programmer, VFX — UE5 · C++ · 2023
6. Under the Cover of Stars — Lead adventure designer — Tabletop · 2023 · ENnie Gold

Amplifier Studios prototype and Floofcorp project: added only if Jens finds showable material (open item O7). Otherwise they appear on the About page and CV only.

## 6. Project page template

Order on every project page:

1. Breadcrumb, title, status badge (e.g. EARLY ALPHA, SHIPPED, SCHOOL PROJECT)
2. One-line summary
3. Hero media (video loop, trailer facade or image) beside the **facts box**
4. Summary: "The goal" and "What I owned", side by side
5. Jump links to deep-dives
6. 1–3 deep-dives, each: heading, lead paragraph, three beats (Problem / Design / Result), one or two figures with captions, optional "What I learned"
7. Links (store, itch.io, trailer)
8. Previous / next project

### Content schema (frontmatter)

```yaml
title: string
slug: string
summary: string            # one line
status: alpha | shipped | school | ongoing | cancelled
order: number              # grid position
featured: boolean
role: string
team: string               # e.g. "Solo", "12 (4 programmers)"
timeline: string           # e.g. "May 2026 – now"
tech: string[]
platform: string
builtWith?: string         # AI disclosure line, FantasyNation only
hero: { type: video | youtube | image, src: string, poster?: string, caption?: string }
thumb: string
links?: { label: string, url: string }[]
```

Body = goal, ownership and deep-dives in MDX, using components `<Beats>`, `<Figure>`, `<BarChart>`, `<Stat>`, `<Learned>`.

## 7. Page content plans

### FantasyNation (flagship)

- **Summary:** "A fully simulated fantasy world built as an open sandbox. Think *Mount & Blade: Warband*, but fantasy. A solo project, designed and tuned by me."
- **Goal:** the greatest open-world sandbox: a living fantasy world where kingdoms raid, feud and go to war on their own, and the player carves out a place in it, from sellsword to ruler (player arc: open item O8). Nothing scripted; every generated world plays differently.
- **Facts:** Solo · Early alpha, not yet playable end to end · May 2026 – now · C# / .NET, MonoGame, JSON content · 176 design specs, 2,000+ commits · Built with (O1).
- **Hero:** 20 s loop, world map → battle, captured from the build with the game's own snapshot/battle-viewer tools.
- **Deep-dive 01 — Reactive warband AI + observer:** warband brain diagram (Safety beats Ambition; interrupt order safety › flee › raid › defense › opportunity); bar chart of time share per action from the 120-day observer run; before/after stat (O2); problem statement (O3); learned (O4).
- **Deep-dive 02 — Battle disengage rework:** problem (enemy units froze when the other side disengaged), design (enemy follows and presses, no reform hold), verification (battle benchmark with determinism hashes), before/after clip.
- **Deep-dive 03 — Generated worlds:** moisture-driven biomes, forests slowing movement, settlement placement; map images from several seeds.

Source material: the FantasyNation2D2 repo (specs in `docs/superpowers/specs/`, observer output in `ai-observer-results/`, game docs in `docs/claude/game.md`). Code is not linked or published unless Jens decides to.

### Older projects

No code access; content comes from Jens's memory plus existing trailers and screenshots. Each gets 1–2 deep-dives and at least one redrawn diagram.

| Project | Deep-dive angle | Material |
|---|---|---|
| Vaettir | AI director controlling tension and pacing for the hunting monster | Trailer, screenshots, director state diagram |
| Super Enucleation 3D PLUS | Lead programming, support for other programmers, readable VFX | itch.io build, screenshots |
| Bard's Tale: Warlocks of Largefearn | Designing feedback and flow for an audio-only game; sole programmer in Fabella | YouTube trailer, Amazon page, flow diagram |
| Pathfinder: Shardfall | Mobile UI/UX flows, in-game marketing material | Images, Paizo announcement, wireframe vs final |
| Under the Cover of Stars | Organized-play adventure design that won ENnie Gold | Cover, award, structure diagram |

### About

Short bio (Luleå, Technical Designer), company founded 2019, tabletop design and ENnie, skills (Unreal, Unity, C++, C#, Blender, Substance Painter, Git, Perforce, Jira, Confluence), education (FutureGames Game Programming, Changemaker Indie Game Development, NTI Technical Programme), work history (Somatoform, Floofcorp, Amplifier Studios, Wanderword). Photo optional.

### CV

Updated PDF: title → Technical Designer; remove duplicate "Blender"; add Somatoform (on-call programmer, Radiant Elusion); add FantasyNation; phone number kept only in the PDF version sent directly, not linked publicly (O5).

## 8. Workflow and build order

1. Scaffold Astro project, tokens, layout, nav/footer, deploy pipeline.
2. Home page with placeholder media.
3. FantasyNation page: capture footage and map images from the build; build diagram and chart components.
4. About page.
5. Older project pages, one at a time, after a short interview with Jens per project.
6. Updated CV.
7. Pre-launch check: links, phone widths, page weight, alt text, spelling.

Roles: Claude builds the site, drafts copy from Jens's notes, draws diagrams, captures FantasyNation media and compresses all media. Jens supplies memories, trailers and screenshots, and approves all copy before it goes live.

## 9. Open items

| # | Question | Blocks |
|---|---|---|
| O1 | Wording of the "Built with" AI disclosure, or omit | FantasyNation page |
| O2 | What changed between observer runs (244 → 44 warbands killed) | Deep-dive 01 stat |
| O3 | Real problem that motivated the warband AI work | Deep-dive 01 |
| O4 | "What I learned" text, in Jens's words | All deep-dives |
| O5 | Dedicated public email address | Footer, CV |
| O6 | Company name/description on Now strip | Home |
| O7 | Showable material from Amplifier Studios / Floofcorp | Project grid |
| O8 | Confirm player arc "from sellsword to ruler" | FantasyNation goal |
| O9 | Permission from Somatoform to show Radiant Elusion details | Radiant Elusion page |
| O10 | Where the portfolio repo lives and GitHub account to host it | Step 1 |
