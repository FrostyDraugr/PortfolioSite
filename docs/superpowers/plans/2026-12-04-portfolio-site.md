# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy Jens Sundqvist's Technical Designer portfolio (home, FantasyNation flagship page, older project pages, About) as a static Astro site on GitHub Pages, per `docs/superpowers/specs/2026-12-04-portfolio-site-design.md`.

**Architecture:** Astro static site. Projects are MDX files in a typed content collection; one dynamic route renders every project page from the same template. Site-wide copy lives in one data module. Pure helpers (URL building, project ordering, YouTube URLs, bar scaling) are unit-tested with Vitest; built HTML in `dist/` is checked by Vitest tests that parse it.

**Tech Stack:** Astro 7, @astrojs/mdx, TypeScript, Vitest, node-html-parser, GitHub Actions + GitHub Pages. Node 24 LTS.

## Global Constraints

- Node: Astro 7.4 requires Node `>=22.23.4`; Vitest 5 requires `^22.12.0 || ^24 || >=26`. Use Node 24 LTS. The machine currently has Node 18.19.1, which is too old (Task 0).
- No client-side framework. Only small inline vanilla scripts.
- Colours (exact): bg `#0f0e0c`, surface `#181613`, surface-2 `#211e1a`, line `#2e2a24`, text `#ece6da`, muted `#a39a8b`, accent `#e0a458`, accent-ink `#1a1206`, sage `#8fb08a` and rust `#c9785b` (diagrams only).
- Fonts: Fraunces (headings), Inter (body), JetBrains Mono (labels/meta), from Google Fonts with `display=swap`.
- Fantasy touches, and only these: grain overlay ~6% opacity, warm radial glow behind hero, seal-style award card, ✦ ornament dividers.
- Dark theme only.
- Copy: headline "From tabletop campaigns to *generated worlds*." Intro: "I design fun, readable and tunable systems in Unreal, Unity and custom engines. Shipped on smart speakers and mobile." Award text spelled "ENnie".
- Privacy: no phone number and no personal Gmail address anywhere in built output **or in the repository** (the repo is public for GitHub Pages). Tests must check with patterns, never by writing the real values.
- Public CV link stays hidden until a phone-free CV exists (`site.cvAvailable = false`).
- Home page first load ≤ 1.5 MB (HTML + local CSS/JS/images, excluding Google Fonts and video files).
- Layout works from 360 px wide with no horizontal scroll.
- Radiant Elusion: card only, linking to Steam and itch.io. No project page, no system details.
- All internal links go through `url()` so the site works under a GitHub Pages base path.

---

## File Structure

```
portfolio/
├── .github/workflows/deploy.yml        # build + deploy to GitHub Pages
├── astro.config.mjs                    # site/base from env, MDX integration
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── tools/make-placeholders.mjs         # writes placeholder SVG art per project
├── public/
│   └── media/fantasynation/            # MP4 loops + posters (Task 8)
├── src/
│   ├── content.config.ts               # projects collection schema
│   ├── content/projects/*.mdx          # one file per project
│   ├── assets/projects/<slug>/         # thumb + hero images (image() pipeline)
│   ├── data/site.ts                    # all site-wide copy and links
│   ├── lib/
│   │   ├── url.ts                      # base-path-aware links
│   │   ├── projects.ts                 # ordering, featured, prev/next, status labels
│   │   ├── youtube.ts                  # id → thumbnail / embed URLs
│   │   └── bars.ts                     # bar chart scaling
│   ├── styles/
│   │   ├── tokens.css                  # colour/font custom properties
│   │   └── global.css                  # reset, base type, grain, utilities
│   ├── layouts/Base.astro              # <head>, fonts, nav, footer
│   ├── components/
│   │   ├── Nav.astro  Footer.astro  Ornament.astro
│   │   ├── home/  Seal.astro  NowStrip.astro  FeaturedTile.astro  ProjectCard.astro
│   │   ├── project/ FactsBox.astro  HeroMedia.astro  YouTubeFacade.astro  ProjectNav.astro
│   │   ├── dive/  Beats.astro  Figure.astro  BarChart.astro  Stat.astro  Learned.astro
│   │   └── diagrams/ WarbandBrain.astro
│   └── pages/
│       ├── index.astro
│       ├── about.astro
│       └── projects/[slug].astro
└── tests/
    ├── unit/   url.test.ts  projects.test.ts  youtube.test.ts  bars.test.ts
    └── dist/   helpers.ts  privacy.test.ts  home.test.ts  project.test.ts
                fantasynation.test.ts  about.test.ts  weight.test.ts
```

---

### Task 0: Prerequisites (Jens does these; agent verifies)

**Files:** none

- [ ] **Step 1: Install Node 24 with fnm (no sudo needed)**

```bash
curl -fsSL https://fnm.vercel.app/install | bash
```

Open a new terminal, then:

```bash
fnm install 24 && fnm default 24
```

- [ ] **Step 2: Install ffmpeg (needed in Task 8)**

```bash
sudo apt install -y ffmpeg
```

- [ ] **Step 3: Decide repo location and GitHub account (spec open item O10)**

Pick a durable folder, e.g. `~/Apps/portfolio`, and the GitHub username. Naming the GitHub repo `<username>.github.io` serves the site at `https://<username>.github.io/` with no base path.

- [ ] **Step 4: Make commits use a GitHub no-reply email**

The repo will be public, so commit metadata must not expose the personal Gmail. In GitHub → Settings → Emails, tick "Keep my email addresses private" and copy the `…@users.noreply.github.com` address. In the repo:

```bash
git config user.email "<id>+<username>@users.noreply.github.com"
```

If existing commits used the Gmail address, rewrite them before the first push (only one spec commit exists at plan time):

```bash
git rebase -r --root --exec 'git commit --amend --no-edit --reset-author'
```

- [ ] **Step 5: Verify**

Run: `node --version && ffmpeg -version | head -1 && git config user.email`
Expected: `v24.x.x`, an ffmpeg version line, and the no-reply address.

---

### Task 1: Scaffold, tokens, base layout and test harness

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`
- Create: `src/styles/tokens.css`, `src/styles/global.css`
- Create: `src/data/site.ts`, `src/lib/url.ts`
- Create: `src/layouts/Base.astro`, `src/components/Nav.astro`, `src/components/Footer.astro`, `src/components/Ornament.astro`
- Create: `src/pages/index.astro` (temporary stub, replaced in Task 4)
- Test: `tests/unit/url.test.ts`, `tests/dist/helpers.ts`, `tests/dist/privacy.test.ts`

**Interfaces:**
- Produces: `url(path: string, base?: string): string`; `site` object (shape below); `<Base title description>` layout with default slot; `<Ornament label>`; `loadPage(route: string): HTMLElement` and `readDist(route: string): string` test helpers.

- [ ] **Step 1: Initialise the project**

```bash
npm init -y
npm install astro @astrojs/mdx
npm install -D vitest node-html-parser typescript @astrojs/check sharp
```

Replace `package.json` `"scripts"` with:

```json
"scripts": {
  "dev": "astro dev",
  "build": "astro build",
  "preview": "astro preview",
  "check": "astro check",
  "test:unit": "vitest run tests/unit",
  "test": "astro build && vitest run"
},
"type": "module"
```

- [ ] **Step 2: Config files**

`astro.config.mjs`:

```js
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'always',
  integrations: [mdx()],
});
```

`tsconfig.json`:

```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist"]
}
```

`vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['tests/**/*.test.ts'] },
});
```

- [ ] **Step 3: Write the failing url() test**

`tests/unit/url.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { url } from '../../src/lib/url';

describe('url', () => {
  it('joins root base and path', () => {
    expect(url('/about/', '/')).toBe('/about/');
  });
  it('joins a sub-path base without double slashes', () => {
    expect(url('/about/', '/portfolio/')).toBe('/portfolio/about/');
    expect(url('about/', '/portfolio')).toBe('/portfolio/about/');
  });
  it('returns the base for the home path', () => {
    expect(url('/', '/portfolio/')).toBe('/portfolio/');
  });
  it('leaves absolute URLs alone', () => {
    expect(url('https://example.com/x', '/portfolio/')).toBe('https://example.com/x');
  });
});
```

- [ ] **Step 4: Run it and see it fail**

Run: `npx vitest run tests/unit/url.test.ts`
Expected: FAIL, cannot resolve `../../src/lib/url`.

- [ ] **Step 5: Implement url()**

`src/lib/url.ts`:

```ts
export function url(path: string, base: string = import.meta.env.BASE_URL ?? '/'): string {
  if (/^[a-z]+:\/\//i.test(path)) return path;
  const b = base.endsWith('/') ? base : `${base}/`;
  const p = path.startsWith('/') ? path.slice(1) : path;
  return `${b}${p}`;
}
```

- [ ] **Step 6: Run it and see it pass**

Run: `npx vitest run tests/unit/url.test.ts`
Expected: PASS (4 tests).

- [ ] **Step 7: Site data**

`src/data/site.ts`:

```ts
export const site = {
  name: 'Jens Sundqvist',
  role: 'Technical Designer',
  location: 'Luleå, Sweden',
  description: 'Technical Designer portfolio of Jens Sundqvist: game systems, AI and simulation design in Unreal, Unity and custom engines.',
  headline: { lead: 'From tabletop campaigns to', em: 'generated worlds' },
  intro: 'I design fun, readable and tunable systems in Unreal, Unity and custom engines. Shipped on smart speakers and mobile.',
  linkedin: 'https://www.linkedin.com/in/jens-sundqvist-88031221b/',
  /** Spec O5: dedicated public address. null hides the email link. */
  email: null as string | null,
  /** Flip to true once public/cv.pdf (phone-free) exists. */
  cvAvailable: false,
  award: {
    kicker: 'ENnie Awards 2023 · Gold',
    title: 'Best Organized Play',
    detail: 'Lead adventure designer and co-author,',
    work: 'Under the Cover of Stars',
  },
  now: [
    { title: 'FantasyNation', detail: 'Solo nation sim, early alpha' },
    { title: 'Somatoform', detail: 'On-call programmer, Radiant Elusion' },
    { title: 'Own company', detail: 'Founder, since 2019' },
  ],
} as const;
```

- [ ] **Step 8: Styles**

`src/styles/tokens.css`:

```css
:root {
  --bg: #0f0e0c;
  --surface: #181613;
  --surface-2: #211e1a;
  --line: #2e2a24;
  --text: #ece6da;
  --muted: #a39a8b;
  --accent: #e0a458;
  --accent-ink: #1a1206;
  --sage: #8fb08a;
  --rust: #c9785b;
  --font-head: 'Fraunces', Georgia, serif;
  --font-body: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
  --gutter: clamp(16px, 4vw, 32px);
  --max: 1100px;
}
```

`src/styles/global.css`:

```css
@import './tokens.css';

*, *::before, *::after { box-sizing: border-box; }
* { margin: 0; }
html { color-scheme: dark; }
body {
  background: var(--bg);
  color: var(--text);
  font: 16px/1.65 var(--font-body);
  min-height: 100vh;
  overflow-x: hidden;
  position: relative;
}
body::before {
  content: "";
  position: fixed; inset: 0; pointer-events: none; z-index: 100; opacity: .06;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");
}
img, video, svg { max-width: 100%; height: auto; display: block; }
a { color: inherit; }
h1, h2, h3 { font-family: var(--font-head); font-weight: 650; line-height: 1.1; }
h1 em, h2 em { font-style: italic; font-weight: 500; color: var(--accent); }
.wrap { max-width: var(--max); margin: 0 auto; padding: 0 var(--gutter); }
.mono { font-family: var(--font-mono); }
.kicker {
  font: 500 12px var(--font-mono); color: var(--accent);
  letter-spacing: .14em; text-transform: uppercase;
}
.btn {
  display: inline-block; padding: 10px 18px; border-radius: 8px; font-weight: 600; font-size: 14px;
  border: 1px solid var(--line); color: var(--text); text-decoration: none;
}
.btn--primary { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
.btn:focus-visible, a:focus-visible, button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
```

- [ ] **Step 9: Layout and shell components**

`src/components/Nav.astro`:

```astro
---
import { site } from '../data/site';
import { url } from '../lib/url';
---
<nav class="nav wrap" aria-label="Main">
  <a class="logo" href={url('/')}>{site.name}<span>.</span></a>
  <ul>
    <li><a href={url('/#projects')}>Projects</a></li>
    <li><a href={url('/about/')}>About</a></li>
    {site.cvAvailable && <li><a class="cv" href={url('/cv.pdf')}>CV ↓</a></li>}
  </ul>
</nav>
<style>
  .nav { display: flex; justify-content: space-between; align-items: center; padding-block: 18px; border-bottom: 1px solid var(--line); }
  .logo { font: 650 19px var(--font-head); text-decoration: none; }
  .logo span { color: var(--accent); }
  ul { display: flex; gap: 24px; list-style: none; padding: 0; font-size: 14px; }
  a { color: var(--muted); text-decoration: none; }
  a:hover { color: var(--text); }
  .logo, .cv { color: var(--text); }
  .cv { color: var(--accent); }
  @media (max-width: 480px) { ul { gap: 14px; } }
</style>
```

`src/components/Footer.astro`:

```astro
---
import { site } from '../data/site';
const year = new Date().getFullYear();
---
<footer class="wrap">
  <span>© {year} {site.name}</span>
  <span class="links">
    <a href={site.linkedin} rel="me noopener" target="_blank">LinkedIn</a>
    {site.email && <a href={`mailto:${site.email}`}>Email</a>}
  </span>
</footer>
<style>
  footer { border-top: 1px solid var(--line); padding-block: 22px; margin-top: 64px; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; color: var(--muted); font-size: 13px; }
  .links { display: flex; gap: 16px; }
  a { color: var(--muted); }
  a:hover { color: var(--accent); }
</style>
```

`src/components/Ornament.astro`:

```astro
---
interface Props { label: string; id?: string }
const { label, id } = Astro.props;
---
<div class="orn" id={id}><span aria-hidden="true">✦</span><h2>{label}</h2><span aria-hidden="true">✦</span></div>
<style>
  .orn { display: flex; align-items: center; gap: 14px; margin: 48px 0 20px; color: var(--accent); }
  .orn::before, .orn::after { content: ""; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, var(--line) 20%, var(--line) 80%, transparent); }
  h2 { font-size: 22px; color: var(--text); }
  span { font-size: 11px; }
</style>
```

`src/layouts/Base.astro`:

```astro
---
import '../styles/global.css';
import Nav from '../components/Nav.astro';
import Footer from '../components/Footer.astro';
import { site } from '../data/site';

interface Props { title?: string; description?: string }
const { title, description = site.description } = Astro.props;
const fullTitle = title ? `${title} · ${site.name}` : `${site.name} · ${site.role}`;
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{fullTitle}</title>
    <meta name="description" content={description} />
    <meta property="og:title" content={fullTitle} />
    <meta property="og:description" content={description} />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,650;1,9..144,500&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" />
  </head>
  <body>
    <a class="sr-only" href="#main">Skip to content</a>
    <Nav />
    <main id="main"><slot /></main>
    <Footer />
  </body>
</html>
```

`src/pages/index.astro` (stub):

```astro
---
import Base from '../layouts/Base.astro';
---
<Base><div class="wrap"><h1>Portfolio</h1></div></Base>
```

- [ ] **Step 10: Dist test helpers and failing privacy test**

`tests/dist/helpers.ts`:

```ts
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse, type HTMLElement } from 'node-html-parser';

export const DIST = join(process.cwd(), 'dist');

export function readDist(route: string): string {
  const clean = route.replace(/^\//, '');
  const file = clean.endsWith('.html') ? clean : join(clean, 'index.html');
  return readFileSync(join(DIST, file), 'utf8');
}

export function loadPage(route: string): HTMLElement {
  return parse(readDist(route));
}

export function allFiles(dir = DIST): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? allFiles(p) : [p];
  });
}
```

`tests/dist/privacy.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { allFiles } from './helpers';

// Patterns only: the real values must never be written into this public repo.
// Separators required, so hashes and long numbers in bundled JS/CSS don't false-positive.
const PHONE = /(\+46[\s-]?\d{2,3}[\s-]\d{2,3}[\s-]\d{2}[\s-]\d{2})|(\b07\d[\s-]\d{2,3}[\s-]\d{2}[\s-]\d{2}\b)/;
const GMAIL = /[a-z0-9._%+-]+@gmail\.com/i;

describe('privacy', () => {
  const textFiles = allFiles().filter((f) => /\.(html|xml|txt|js|css|json)$/.test(f));

  it('built output has text files', () => {
    expect(textFiles.length).toBeGreaterThan(0);
  });

  it.each(textFiles)('%s has no phone number or Gmail address', (file) => {
    const body = readFileSync(file, 'utf8');
    expect(body).not.toMatch(PHONE);
    expect(body).not.toMatch(GMAIL);
  });
});
```

- [ ] **Step 11: Run the full suite**

Run: `npm test`
Expected: build succeeds; url tests and privacy tests PASS.

If the build fails because a config API changed in Astro 7, check https://docs.astro.build/en/reference/configuration-reference/ and fix the config before continuing.

- [ ] **Step 12: Commit**

```bash
git add package.json package-lock.json astro.config.mjs tsconfig.json vitest.config.ts src tests
git commit -m "feat: scaffold Astro site with tokens, base layout and test harness"
```

---

### Task 2: Pure helpers (projects, YouTube, bars)

**Files:**
- Create: `src/lib/projects.ts`, `src/lib/youtube.ts`, `src/lib/bars.ts`
- Test: `tests/unit/projects.test.ts`, `tests/unit/youtube.test.ts`, `tests/unit/bars.test.ts`

**Interfaces:**
- Produces:
  - `type Status = 'alpha' | 'shipped' | 'school' | 'ongoing' | 'shelved'`
  - `statusLabel(s: Status): string`
  - `interface ProjectLike { id: string; data: { order: number; featured: boolean; page: boolean } }`
  - `sortProjects<T extends ProjectLike>(list: T[]): T[]` (by `order`, then `id`)
  - `featuredProject<T extends ProjectLike>(list: T[]): T | undefined`
  - `gridProjects<T extends ProjectLike>(list: T[]): T[]` (sorted, not featured)
  - `neighbours<T extends ProjectLike>(list: T[], id: string): { prev?: T; next?: T }` (only projects with `page: true`)
  - `youtubeThumb(id: string): string`, `youtubeEmbed(id: string): string`
  - `interface BarRow { label: string; value: number }`, `scaleBars(rows: BarRow[]): (BarRow & { width: number })[]` (width 0–100, largest = 100)

- [ ] **Step 1: Write failing tests**

`tests/unit/projects.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { sortProjects, featuredProject, gridProjects, neighbours, statusLabel } from '../../src/lib/projects';

const p = (id: string, order: number, featured = false, page = true) => ({ id, data: { order, featured, page } });
const list = [p('c', 2), p('a', 0, true), p('re', 1, false, false), p('b', 2), p('d', 3)];

describe('projects', () => {
  it('sorts by order then id', () => {
    expect(sortProjects(list).map((x) => x.id)).toEqual(['a', 're', 'b', 'c', 'd']);
  });
  it('finds the featured project', () => {
    expect(featuredProject(list)?.id).toBe('a');
  });
  it('grid excludes the featured project', () => {
    expect(gridProjects(list).map((x) => x.id)).toEqual(['re', 'b', 'c', 'd']);
  });
  it('neighbours skip projects without a page', () => {
    const n = neighbours(list, 'b');
    expect(n.prev?.id).toBe('a');
    expect(n.next?.id).toBe('c');
  });
  it('first and last have one neighbour', () => {
    expect(neighbours(list, 'a').prev).toBeUndefined();
    expect(neighbours(list, 'd').next).toBeUndefined();
  });
  it('labels statuses', () => {
    expect(statusLabel('alpha')).toBe('EARLY ALPHA');
    expect(statusLabel('shipped')).toBe('SHIPPED');
    expect(statusLabel('school')).toBe('SCHOOL PROJECT');
    expect(statusLabel('ongoing')).toBe('ONGOING');
    expect(statusLabel('shelved')).toBe('ON ICE');
  });
});
```

`tests/unit/youtube.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { youtubeThumb, youtubeEmbed } from '../../src/lib/youtube';

describe('youtube', () => {
  it('builds the thumbnail URL', () => {
    expect(youtubeThumb('1lyBlmm2roU')).toBe('https://i.ytimg.com/vi/1lyBlmm2roU/hqdefault.jpg');
  });
  it('builds a privacy-enhanced autoplay embed URL', () => {
    expect(youtubeEmbed('1lyBlmm2roU')).toBe('https://www.youtube-nocookie.com/embed/1lyBlmm2roU?autoplay=1&rel=0');
  });
  it('rejects ids that are not YouTube ids', () => {
    expect(() => youtubeThumb('bad id/../')).toThrow();
  });
});
```

`tests/unit/bars.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { scaleBars } from '../../src/lib/bars';

describe('scaleBars', () => {
  it('scales the largest value to 100', () => {
    const out = scaleBars([{ label: 'Raid', value: 45.5 }, { label: 'Patrol', value: 18.2 }]);
    expect(out[0].width).toBe(100);
    expect(out[1].width).toBeCloseTo(40, 5);
  });
  it('handles all zeros', () => {
    expect(scaleBars([{ label: 'x', value: 0 }])[0].width).toBe(0);
  });
  it('handles an empty list', () => {
    expect(scaleBars([])).toEqual([]);
  });
});
```

- [ ] **Step 2: Run and see them fail**

Run: `npm run test:unit`
Expected: FAIL, the three modules cannot be resolved.

- [ ] **Step 3: Implement**

`src/lib/projects.ts`:

```ts
export type Status = 'alpha' | 'shipped' | 'school' | 'ongoing' | 'shelved';

const LABELS: Record<Status, string> = {
  alpha: 'EARLY ALPHA',
  shipped: 'SHIPPED',
  school: 'SCHOOL PROJECT',
  ongoing: 'ONGOING',
  shelved: 'ON ICE',
};

export function statusLabel(s: Status): string {
  return LABELS[s];
}

export interface ProjectLike {
  id: string;
  data: { order: number; featured: boolean; page: boolean };
}

export function sortProjects<T extends ProjectLike>(list: T[]): T[] {
  return [...list].sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}

export function featuredProject<T extends ProjectLike>(list: T[]): T | undefined {
  return sortProjects(list).find((p) => p.data.featured);
}

export function gridProjects<T extends ProjectLike>(list: T[]): T[] {
  return sortProjects(list).filter((p) => !p.data.featured);
}

export function neighbours<T extends ProjectLike>(list: T[], id: string): { prev?: T; next?: T } {
  const pages = sortProjects(list).filter((p) => p.data.page);
  const i = pages.findIndex((p) => p.id === id);
  if (i === -1) return {};
  return { prev: pages[i - 1], next: pages[i + 1] };
}
```

`src/lib/youtube.ts`:

```ts
const ID = /^[A-Za-z0-9_-]{11}$/;

function check(id: string): string {
  if (!ID.test(id)) throw new Error(`Not a YouTube video id: ${id}`);
  return id;
}

export function youtubeThumb(id: string): string {
  return `https://i.ytimg.com/vi/${check(id)}/hqdefault.jpg`;
}

export function youtubeEmbed(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${check(id)}?autoplay=1&rel=0`;
}
```

`src/lib/bars.ts`:

```ts
export interface BarRow { label: string; value: number }

export function scaleBars(rows: BarRow[]): (BarRow & { width: number })[] {
  const max = Math.max(0, ...rows.map((r) => r.value));
  return rows.map((r) => ({ ...r, width: max === 0 ? 0 : (r.value / max) * 100 }));
}
```

- [ ] **Step 4: Run and see them pass**

Run: `npm run test:unit`
Expected: PASS (all unit tests, including url).

- [ ] **Step 5: Commit**

```bash
git add src/lib tests/unit
git commit -m "feat: project ordering, YouTube and bar-scaling helpers"
```

---

### Task 3: Projects content collection and project entries

**Files:**
- Create: `src/content.config.ts`
- Create: `tools/make-placeholders.mjs`
- Create: `src/assets/projects/<slug>/thumb.png` and `hero.png` for each slug (generated placeholders)
- Create: `src/content/projects/{fantasynation,radiant-elusion,vaettir,bards-tale,shardfall,super-enucleation,under-the-cover-of-stars}.mdx`

**Interfaces:**
- Consumes: `Status` values from Task 2 (schema enum must match exactly).
- Produces: collection `projects`; each entry `id` = filename slug; `data` fields exactly as the schema below. Later tasks read `data.title`, `summary`, `cardRole`, `status`, `order`, `featured`, `page`, `externalUrl`, `role`, `team`, `timeline`, `tech`, `platform`, `scope`, `builtWith`, `hero`, `thumb`, `links`, `meta`.

- [ ] **Step 1: Schema**

`src/content.config.ts`:

```ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      cardRole: z.string(),
      meta: z.string(),                       // card meta line, e.g. "UE5 · C++ · 2023"
      status: z.enum(['alpha', 'shipped', 'school', 'ongoing', 'shelved']),
      order: z.number(),
      featured: z.boolean().default(false),
      page: z.boolean().default(true),
      externalUrl: z.string().url().optional(), // where the card links when page is false
      role: z.string(),
      team: z.string(),
      timeline: z.string(),
      tech: z.array(z.string()).default([]),
      platform: z.string(),
      scope: z.string().optional(),
      builtWith: z.string().optional(),
      hero: z.discriminatedUnion('type', [
        z.object({ type: z.literal('image'), src: image(), alt: z.string(), caption: z.string().optional() }),
        z.object({ type: z.literal('youtube'), id: z.string(), title: z.string() }),
        z.object({ type: z.literal('video'), src: z.string(), poster: z.string(), caption: z.string().optional() }),
      ]),
      thumb: image(),
      thumbAlt: z.string(),
      links: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
    }).refine((d) => d.page || d.externalUrl, { message: 'Projects without a page need externalUrl' }),
});

export const collections = { projects };
```

- [ ] **Step 2: Placeholder art generator**

`tools/make-placeholders.mjs`:

```js
// Writes simple dark placeholder PNGs so image() fields resolve before real media exists.
import { mkdirSync, existsSync } from 'node:fs';
import sharp from 'sharp';

const projects = {
  'fantasynation': 'FantasyNation',
  'radiant-elusion': 'Radiant Elusion',
  'vaettir': 'Vaettir',
  'bards-tale': "Bard's Tale",
  'shardfall': 'Pathfinder: Shardfall',
  'super-enucleation': 'Super Enucleation 3D PLUS',
  'under-the-cover-of-stars': 'Under the Cover of Stars',
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&#39;');
const svg = (w, h, label) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<rect width="100%" height="100%" fill="#211e1a"/>
<text x="50%" y="50%" fill="#5b5348" font-family="monospace" font-size="${Math.round(h / 12)}" text-anchor="middle" dominant-baseline="middle">${esc(label)}</text>
</svg>`;

for (const [slug, title] of Object.entries(projects)) {
  const dir = `src/assets/projects/${slug}`;
  mkdirSync(dir, { recursive: true });
  for (const [name, w, h] of [['thumb', 800, 450], ['hero', 1600, 900]]) {
    const file = `${dir}/${name}.png`;
    // PNG, not SVG: Astro's image pipeline resizes raster images but passes SVG through untouched.
    if (!existsSync(file)) await sharp(Buffer.from(svg(w, h, `${title}: ${name}`))).png().toFile(file);
  }
}
console.log('placeholders ready');
```

Run: `node tools/make-placeholders.mjs`
Expected: `placeholders ready`; 14 PNG files under `src/assets/projects/`. Existing files are never overwritten, so real art added later is safe.

- [ ] **Step 3: Project entries**

Body content for older projects is a first draft from the old site; each gets rewritten after a short interview with Jens (separate plan). Use these files exactly.

`src/content/projects/fantasynation.mdx`:

```mdx
---
title: FantasyNation
summary: "A fully simulated fantasy world built as an open sandbox. Think Mount & Blade: Warband, but fantasy. A solo project, designed and tuned by me."
cardRole: Systems design, AI, simulation
meta: C# · .NET · MonoGame · 2026–now
status: alpha
order: 0
featured: true
role: "Solo: design, systems, tuning"
team: Solo
timeline: May 2026 – now
tech: [C#, .NET, MonoGame, JSON content]
platform: PC
scope: 176 design specs · 2,000+ commits
builtWith: AI coding agents, directed by my specs and reviews
hero:
  type: image
  src: ../../assets/projects/fantasynation/hero.png
  alt: FantasyNation world map with warbands moving between settlements
thumb: ../../assets/projects/fantasynation/thumb.png
thumbAlt: FantasyNation world map
---

Body written in Task 6.
```

`src/content/projects/radiant-elusion.mdx`:

```mdx
---
title: Radiant Elusion
summary: First-person arcade platformer by Somatoform, in development.
cardRole: On-call programmer
meta: Somatoform · PC
status: ongoing
order: 1
page: false
externalUrl: https://store.steampowered.com/app/3021220/
role: On-call programmer
team: Somatoform
timeline: Ongoing
platform: PC
hero:
  type: image
  src: ../../assets/projects/radiant-elusion/hero.png
  alt: Radiant Elusion cover art
thumb: ../../assets/projects/radiant-elusion/thumb.png
thumbAlt: Radiant Elusion cover art
links:
  - { label: Steam, url: "https://store.steampowered.com/app/3021220/" }
  - { label: itch.io, url: "https://somatoform-interactive.itch.io/radiantelusionsample" }
---
```

`src/content/projects/vaettir.mdx`:

```mdx
---
title: Vaettir
summary: A horror game where a monster hunts the player, driven by an AI director inspired by Alien Isolation.
cardRole: Monster AI director
meta: UE5 · C++ · 2023
status: school
order: 2
role: AI programmer, monster AI director
team: FutureGames team project
timeline: 2023
tech: [Unreal Engine 5, C++]
platform: PC (Windows)
hero:
  type: image
  src: ../../assets/projects/vaettir/hero.png
  alt: Vaettir gameplay screenshot
thumb: ../../assets/projects/vaettir/thumb.png
thumbAlt: Vaettir gameplay screenshot
links:
  - { label: Play on itch.io, url: "https://futuregames.itch.io/fg22ft-gp3-north-team03" }
---

## The goal

A monster that feels like it is hunting you, not following a script.

## What I owned

The AI for the hunting monster, built around a director that decides how close the monster gets and when it backs off.
```

`src/content/projects/bards-tale.mdx`:

```mdx
---
title: "Bard's Tale: Warlocks of Largefearn"
summary: An audio-only adventure for smart speakers, released on Amazon Alexa.
cardRole: Lead programmer, audio-only design
meta: Alexa · JavaScript · 2021 · shipped
status: shipped
order: 3
role: Sole programmer and product owner
team: Wanderword
timeline: 2021
tech: [Fabella (in-house engine), JavaScript]
platform: Amazon Alexa (audio only)
hero:
  type: youtube
  id: 1lyBlmm2roU
  title: "Bard's Tale: Warlocks of Largefearn trailer"
thumb: ../../assets/projects/bards-tale/thumb.png
thumbAlt: "Bard's Tale: Warlocks of Largefearn key art"
links:
  - { label: Amazon store page, url: "https://www.amazon.com/Bards-Tale-Warlocks-Largefearn/dp/B09N9Y95NY" }
  - { label: Trailer on YouTube, url: "https://www.youtube.com/watch?v=1lyBlmm2roU" }
---

## The goal

A full adventure game with no screen: every choice, threat and reward has to land through sound alone.

## What I owned

All game code, written in Wanderword's in-house engine Fabella, and its maintenance after release.
```

`src/content/projects/shardfall.mdx`:

```mdx
---
title: "Pathfinder: Shardfall"
summary: An adventure set in Paizo's Pathfinder world, now on ice.
cardRole: UI/UX programmer, VFX
meta: Unity · C# · 2022
status: shelved
order: 4
role: UI/UX programmer, VFX, marketing material
team: Wanderword
timeline: 2022
tech: [Unity, C#]
platform: Mobile
hero:
  type: image
  src: ../../assets/projects/shardfall/hero.png
  alt: "Pathfinder: Shardfall screenshot"
thumb: ../../assets/projects/shardfall/thumb.png
thumbAlt: "Pathfinder: Shardfall screenshot"
links:
  - { label: Paizo announcement, url: "https://paizo.com/community/blog/v5748dyo6si1d?Audio-Pathfinder-Adventure-Shardfall-Coming" }
---

## The goal

Bring a Pathfinder adventure to phones with a UI that works one-handed.

## What I owned

The mobile-friendly front end, UX, VFX, and in-game marketing material for trailers and showcases.
```

`src/content/projects/super-enucleation.mdx`:

```mdx
---
title: Super Enucleation 3D PLUS
summary: A fast arcade game built by a FutureGames team that played it for hours.
cardRole: Lead programmer, VFX
meta: UE5 · C++ · 2023
status: school
order: 5
role: Lead programmer, VFX artist
team: FutureGames team project
timeline: 2023
tech: [Unreal Engine 5, C++]
platform: PC (Windows)
hero:
  type: image
  src: ../../assets/projects/super-enucleation/hero.png
  alt: Super Enucleation 3D PLUS screenshot
thumb: ../../assets/projects/super-enucleation/thumb.png
thumbAlt: Super Enucleation 3D PLUS screenshot
links:
  - { label: Play on itch.io, url: "https://futuregames.itch.io/super-enucleation-3d-plus" }
---

## The goal

An arcade game the team would keep playing after the deadline.

## What I owned

Lead programming, support for the other programmers, and the game's VFX.
```

`src/content/projects/under-the-cover-of-stars.mdx`:

```mdx
---
title: Under the Cover of Stars
summary: An organized-play tabletop adventure that won the 2023 ENnie Award for Best Organized Play (Gold).
cardRole: Lead adventure designer
meta: Tabletop · 2023 · ENnie Gold
status: shipped
order: 6
role: Lead adventure designer, co-author
team: Co-authored
timeline: 2023
tech: [Tabletop RPG]
platform: Tabletop (organized play)
hero:
  type: image
  src: ../../assets/projects/under-the-cover-of-stars/hero.png
  alt: Under the Cover of Stars cover
thumb: ../../assets/projects/under-the-cover-of-stars/thumb.png
thumbAlt: Under the Cover of Stars cover
---

## The goal

An adventure that many groups can run at once and still share one story.

## What I owned

Lead adventure design and co-authorship.
```

- [ ] **Step 4: Build to validate the schema**

Run: `npm run build`
Expected: build succeeds. Deliberately break one entry (change `status: school` to `status: done` in `vaettir.mdx`), run again, expect a schema error naming `status`, then revert.

If the import paths `astro/loaders` or `astro/zod` fail in Astro 7, check https://docs.astro.build/en/guides/content-collections/ for the current import locations and update `src/content.config.ts` only.

- [ ] **Step 5: Commit**

```bash
git add src/content.config.ts src/content src/assets tools/make-placeholders.mjs
git commit -m "feat: projects content collection with seven project entries"
```

---

### Task 4: Home page

**Files:**
- Create: `src/components/home/Seal.astro`, `NowStrip.astro`, `FeaturedTile.astro`, `ProjectCard.astro`
- Modify: `src/pages/index.astro` (replace stub)
- Test: `tests/dist/home.test.ts`

**Interfaces:**
- Consumes: `site` (Task 1), `url()` (Task 1), `featuredProject`, `gridProjects`, `statusLabel` (Task 2), collection `projects` (Task 3), `<Ornament>` (Task 1).
- Produces: `<ProjectCard project>` and `<FeaturedTile project>`, where `project` is a `CollectionEntry<'projects'>`.

- [ ] **Step 1: Failing test**

`tests/dist/home.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { loadPage } from './helpers';

const home = loadPage('/');

describe('home page', () => {
  it('shows the role and headline', () => {
    expect(home.querySelector('.hero .kicker')?.text).toContain('Technical Designer');
    const h1 = home.querySelector('h1');
    expect(h1?.text.replace(/\s+/g, ' ').trim()).toBe('From tabletop campaigns to generated worlds.');
    expect(h1?.querySelector('em')?.text).toBe('generated worlds');
  });

  it('shows the intro line exactly', () => {
    expect(home.querySelector('.lede')?.text.trim()).toBe(
      'I design fun, readable and tunable systems in Unreal, Unity and custom engines. Shipped on smart speakers and mobile.',
    );
  });

  it('shows the ENnie award with the official spelling', () => {
    const seal = home.querySelector('.seal');
    expect(seal?.text).toContain('ENnie Awards 2023');
    expect(seal?.text).toContain('Best Organized Play');
    expect(home.text).not.toContain('ENNIE');
  });

  it('shows three Now items', () => {
    expect(home.querySelectorAll('.now li').length).toBe(3);
    expect(home.querySelector('.now')?.text).toContain('Founder, since 2019');
  });

  it('features FantasyNation with an alpha badge', () => {
    const feat = home.querySelector('.featured');
    expect(feat?.querySelector('h3')?.text).toBe('FantasyNation');
    expect(feat?.text).toContain('EARLY ALPHA');
    expect(feat?.querySelector('a')?.getAttribute('href')).toBe('/projects/fantasynation/');
  });

  it('lists six grid projects in order', () => {
    const titles = home.querySelectorAll('#projects .card h3').map((h) => h.text.trim());
    expect(titles).toEqual([
      'Radiant Elusion',
      'Vaettir',
      "Bard's Tale: Warlocks of Largefearn",
      'Pathfinder: Shardfall',
      'Super Enucleation 3D PLUS',
      'Under the Cover of Stars',
    ]);
  });

  it('links Radiant Elusion only to external stores', () => {
    const card = home.querySelectorAll('#projects .card')[0];
    const hrefs = card.querySelectorAll('a').map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('https://store.steampowered.com/app/3021220/');
    expect(hrefs.some((h) => h?.startsWith('/projects/'))).toBe(false);
  });

  it('hides the CV link while no public CV exists', () => {
    expect(home.querySelector('a[href$="cv.pdf"]')).toBeNull();
  });
});
```

- [ ] **Step 2: Run and see it fail**

Run: `npm test`
Expected: home tests FAIL (stub page has no hero).

- [ ] **Step 3: Components**

`src/components/home/Seal.astro`:

```astro
---
import { site } from '../../data/site';
const a = site.award;
---
<aside class="seal" aria-label="Award">
  <p class="kicker">{a.kicker}</p>
  <p class="title">{a.title}</p>
  <p class="detail">{a.detail} <i>{a.work}</i></p>
</aside>
<style>
  .seal { border: 1px solid #5a4528; background: linear-gradient(160deg, #241c12, #17130e); border-radius: 10px; padding: 20px 22px; position: relative; }
  .seal::after { content: "✦"; position: absolute; top: 14px; right: 16px; color: var(--accent); font-size: 14px; }
  .kicker { font-size: 11px; letter-spacing: .1em; }
  .title { font: 650 23px/1.2 var(--font-head); margin: 6px 0; }
  .detail { color: var(--muted); font-size: 13px; }
</style>
```

`src/components/home/NowStrip.astro`:

```astro
---
import { site } from '../../data/site';
---
<section class="now wrap" aria-label="What I'm doing now">
  <p class="label">Now</p>
  <ul>
    {site.now.map((n) => <li><b>{n.title}</b><span>{n.detail}</span></li>)}
  </ul>
</section>
<style>
  .now { display: grid; grid-template-columns: auto 1fr; margin-top: 8px; }
  .label, ul { border: 1px solid var(--line); background: var(--surface); }
  .label { font: 500 11px var(--font-mono); color: var(--accent); letter-spacing: .12em; text-transform: uppercase; display: flex; align-items: center; padding: 14px 18px; border-radius: 10px 0 0 10px; border-right: 0; }
  ul { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); border-radius: 0 10px 10px 0; }
  li { padding: 14px 18px; border-left: 1px solid var(--line); font-size: 13px; }
  b { display: block; font-size: 14px; }
  span { color: var(--muted); }
  @media (max-width: 760px) {
    .now { grid-template-columns: 1fr; }
    .label { border-radius: 10px 10px 0 0; border-right: 1px solid var(--line); border-bottom: 0; }
    ul { grid-template-columns: 1fr; border-radius: 0 0 10px 10px; }
    li { border-left: 0; border-top: 1px solid var(--line); }
  }
</style>
```

`src/components/home/FeaturedTile.astro`:

```astro
---
import { Image } from 'astro:assets';
import type { CollectionEntry } from 'astro:content';
import { statusLabel } from '../../lib/projects';
import { url } from '../../lib/url';

interface Props { project: CollectionEntry<'projects'> }
const { project } = Astro.props;
const d = project.data;
const href = url(`/projects/${project.id}/`);
---
<article class="featured">
  <a class="media" href={href} tabindex="-1" aria-hidden="true">
    <Image src={d.thumb} alt="" widths={[640, 960, 1280]} sizes="(max-width: 820px) 100vw, 640px" />
    <span class="badge">{statusLabel(d.status)}</span>
  </a>
  <div class="body">
    <h3><a href={href}>{d.title}</a></h3>
    <p>{d.summary}</p>
    <ul class="tags">{d.tech.map((t) => <li>{t}</li>)}<li>{d.timeline}</li></ul>
  </div>
</article>
<style>
  .featured { display: grid; grid-template-columns: 1.5fr 1fr; border: 1px solid var(--line); border-radius: 12px; overflow: hidden; background: var(--surface); }
  .media { position: relative; display: block; }
  .media :global(img) { width: 100%; height: 100%; object-fit: cover; }
  .badge { position: absolute; top: 14px; left: 14px; font: 500 11px var(--font-mono); background: rgba(0,0,0,.6); border: 1px solid var(--accent); color: var(--accent); padding: 4px 9px; border-radius: 999px; letter-spacing: .06em; }
  .body { padding: 26px; }
  h3 { font-size: 30px; }
  h3 a { text-decoration: none; }
  h3 a:hover { color: var(--accent); }
  p { color: var(--muted); margin: 10px 0 16px; font-size: 14px; }
  .tags { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
  .tags li { font: 500 11px var(--font-mono); color: var(--muted); border: 1px solid var(--line); padding: 3px 8px; border-radius: 5px; }
  @media (max-width: 820px) { .featured { grid-template-columns: 1fr; } }
</style>
```

`src/components/home/ProjectCard.astro`:

```astro
---
import { Image } from 'astro:assets';
import type { CollectionEntry } from 'astro:content';
import { url } from '../../lib/url';

interface Props { project: CollectionEntry<'projects'> }
const { project } = Astro.props;
const d = project.data;
const href = d.page ? url(`/projects/${project.id}/`) : d.externalUrl!;
const external = !d.page;
---
<article class="card">
  <a class="thumb" href={href} tabindex="-1" aria-hidden="true" {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
    <Image src={d.thumb} alt="" widths={[400, 800]} sizes="(max-width: 600px) 100vw, 360px" />
    {d.status === 'ongoing' && <span class="live">ONGOING</span>}
  </a>
  <div class="body">
    <h3><a href={href} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>{d.title}</a></h3>
    <p class="role">{d.cardRole}</p>
    <p class="meta">{d.meta}</p>
    {external && d.links.length > 0 && (
      <p class="ext">{d.links.map((l) => <a href={l.url} target="_blank" rel="noopener">{l.label} ↗</a>)}</p>
    )}
  </div>
</article>
<style>
  .card { border: 1px solid var(--line); border-radius: 10px; overflow: hidden; background: var(--surface); transition: border-color .2s, transform .2s; }
  .card:hover { border-color: var(--accent); transform: translateY(-2px); }
  .thumb { position: relative; display: block; aspect-ratio: 16 / 9; background: var(--surface-2); }
  .thumb :global(img) { width: 100%; height: 100%; object-fit: cover; }
  .live { position: absolute; top: 10px; left: 10px; font: 500 10px var(--font-mono); color: var(--accent); background: rgba(0,0,0,.6); padding: 3px 7px; border-radius: 999px; border: 1px solid #5a4528; }
  .body { padding: 12px 14px 14px; }
  h3 { font: 600 15px var(--font-body); }
  h3 a { text-decoration: none; }
  .role { color: var(--accent); font-size: 12px; margin: 2px 0 6px; }
  .meta, .ext { font: 11px var(--font-mono); color: var(--muted); }
  .ext { display: flex; gap: 12px; margin-top: 6px; }
  .ext a:hover { color: var(--accent); }
  @media (prefers-reduced-motion: reduce) { .card { transition: none; } .card:hover { transform: none; } }
</style>
```

- [ ] **Step 4: Home page**

`src/pages/index.astro`:

```astro
---
import { getCollection } from 'astro:content';
import Base from '../layouts/Base.astro';
import Ornament from '../components/Ornament.astro';
import Seal from '../components/home/Seal.astro';
import NowStrip from '../components/home/NowStrip.astro';
import FeaturedTile from '../components/home/FeaturedTile.astro';
import ProjectCard from '../components/home/ProjectCard.astro';
import { site } from '../data/site';
import { featuredProject, gridProjects } from '../lib/projects';
import { url } from '../lib/url';

const all = await getCollection('projects');
const featured = featuredProject(all);
const grid = gridProjects(all);
---
<Base>
  <div class="glow" aria-hidden="true"></div>
  <section class="hero wrap">
    <div>
      <p class="kicker">{site.role} · {site.location}</p>
      <h1>{site.headline.lead} <em>{site.headline.em}</em>.</h1>
      <p class="lede">{site.intro}</p>
      <p class="cta">
        <a class="btn btn--primary" href={url('/#projects')}>See projects</a>
        {site.cvAvailable && <a class="btn" href={url('/cv.pdf')}>Download CV</a>}
      </p>
    </div>
    <Seal />
  </section>

  <NowStrip />

  <div class="wrap">
    {featured && (<><Ornament label="Featured" /><FeaturedTile project={featured} /></>)}
    <Ornament label="Projects" id="projects" />
    <div class="grid">{grid.map((p) => <ProjectCard project={p} />)}</div>
  </div>
</Base>
<style>
  .glow { position: absolute; top: -180px; right: -120px; width: min(620px, 100vw); height: 520px; pointer-events: none; background: radial-gradient(closest-side, rgba(224,164,88,.16), transparent); }
  .hero { display: grid; grid-template-columns: 1.4fr 1fr; gap: 40px; align-items: end; padding-top: 72px; padding-bottom: 40px; position: relative; }
  .kicker { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
  .kicker::before { content: ""; width: 22px; height: 1px; background: var(--accent); }
  h1 { font-size: clamp(34px, 5vw, 56px); line-height: 1.06; letter-spacing: -.01em; }
  .lede { color: var(--muted); font-size: 17px; margin-top: 18px; max-width: 54ch; }
  .cta { display: flex; gap: 12px; margin-top: 26px; flex-wrap: wrap; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  @media (max-width: 820px) { .hero { grid-template-columns: 1fr; padding-top: 48px; } .grid { grid-template-columns: 1fr 1fr; } }
  @media (max-width: 560px) { .grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 5: Run and see it pass**

Run: `npm test`
Expected: home, privacy and unit tests PASS.

- [ ] **Step 6: Commit**

```bash
git add src/components/home src/pages/index.astro tests/dist/home.test.ts
git commit -m "feat: home page with hero, award seal, now strip, featured tile and project grid"
```

---

### Task 5: Project page template

**Files:**
- Create: `src/components/project/FactsBox.astro`, `HeroMedia.astro`, `YouTubeFacade.astro`, `ProjectNav.astro`
- Create: `src/pages/projects/[slug].astro`
- Test: `tests/dist/project.test.ts`

**Interfaces:**
- Consumes: collection `projects`, `neighbours`, `statusLabel`, `youtubeThumb`, `youtubeEmbed`, `url`.
- Produces: route `/projects/<id>/` for every entry with `page: true`; the MDX body renders inside `<div class="prose">`.

- [ ] **Step 1: Failing test**

`tests/dist/project.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadPage, DIST } from './helpers';

const PAGES = ['fantasynation', 'vaettir', 'bards-tale', 'shardfall', 'super-enucleation', 'under-the-cover-of-stars'];
const FACTS = ['Role', 'Team', 'Timeline', 'Tech', 'Platform', 'Status'];

describe('project pages', () => {
  it('Radiant Elusion has no page', () => {
    expect(existsSync(join(DIST, 'projects/radiant-elusion/index.html'))).toBe(false);
  });

  it.each(PAGES)('%s has a title, badge, hero and full facts box', (slug) => {
    const page = loadPage(`/projects/${slug}/`);
    expect(page.querySelector('h1')?.text.length).toBeGreaterThan(0);
    expect(page.querySelector('.badge')?.text.length).toBeGreaterThan(0);
    expect(page.querySelector('.hero-media')).not.toBeNull();
    const labels = page.querySelectorAll('.facts dt').map((d) => d.text.trim());
    for (const f of FACTS) expect(labels).toContain(f);
  });

  it('Bard\'s Tale uses a click-to-load YouTube facade, no iframe up front', () => {
    const page = loadPage('/projects/bards-tale/');
    expect(page.querySelector('iframe')).toBeNull();
    const btn = page.querySelector('button.yt');
    expect(btn?.getAttribute('data-embed')).toBe('https://www.youtube-nocookie.com/embed/1lyBlmm2roU?autoplay=1&rel=0');
  });

  it('prev/next skip pages that do not exist', () => {
    const page = loadPage('/projects/vaettir/');
    expect(page.querySelector('.pnav .prev')?.getAttribute('href')).toBe('/projects/fantasynation/');
    expect(page.querySelector('.pnav .next')?.getAttribute('href')).toBe('/projects/bards-tale/');
  });

  it('FantasyNation facts include scope and the AI disclosure', () => {
    const page = loadPage('/projects/fantasynation/');
    const labels = page.querySelectorAll('.facts dt').map((d) => d.text.trim());
    expect(labels).toContain('Scope');
    expect(labels).toContain('Built with');
  });
});
```

- [ ] **Step 2: Run and see it fail**

Run: `npm test`
Expected: project tests FAIL (no pages built).

- [ ] **Step 3: Components**

`src/components/project/FactsBox.astro`:

```astro
---
import type { CollectionEntry } from 'astro:content';
import { statusLabel } from '../../lib/projects';

interface Props { data: CollectionEntry<'projects'>['data'] }
const { data: d } = Astro.props;
const rows: [string, string | undefined][] = [
  ['Role', d.role],
  ['Team', d.team],
  ['Timeline', d.timeline],
  ['Tech', d.tech.join(' · ') || undefined],
  ['Platform', d.platform],
  ['Status', statusLabel(d.status)],
  ['Scope', d.scope],
  ['Built with', d.builtWith],
];
---
<dl class="facts">
  {rows.filter(([, v]) => v).map(([k, v]) => (<><dt>{k}</dt><dd>{v}</dd></>))}
</dl>
<style>
  .facts { display: grid; grid-template-columns: auto 1fr; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); align-self: start; }
  dt, dd { padding: 9px 18px; border-bottom: 1px solid var(--line); font-size: 14px; }
  dt { font: 500 11px var(--font-mono); color: var(--accent); text-transform: uppercase; letter-spacing: .08em; padding-top: 12px; }
  dt:nth-last-of-type(1), dd:nth-last-of-type(1) { border-bottom: 0; }
</style>
```

`src/components/project/YouTubeFacade.astro`:

```astro
---
import { youtubeThumb, youtubeEmbed } from '../../lib/youtube';
interface Props { id: string; title: string }
const { id, title } = Astro.props;
---
<button class="yt" type="button" data-embed={youtubeEmbed(id)} data-title={title} aria-label={`Play video: ${title}`}>
  <img src={youtubeThumb(id)} alt="" loading="lazy" width="480" height="360" />
  <span class="play" aria-hidden="true">▶</span>
</button>
<script>
  for (const btn of document.querySelectorAll<HTMLButtonElement>('button.yt')) {
    btn.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = btn.dataset.embed!;
      f.title = btn.dataset.title ?? 'Video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.allowFullscreen = true;
      f.className = 'yt-frame';
      btn.replaceWith(f);
    }, { once: true });
  }
</script>
<style>
  .yt { position: relative; display: block; width: 100%; aspect-ratio: 16 / 9; border: 0; padding: 0; cursor: pointer; background: #000; }
  .yt img { width: 100%; height: 100%; object-fit: cover; opacity: .85; }
  .play { position: absolute; inset: 0; margin: auto; width: 68px; height: 48px; display: grid; place-items: center; border-radius: 12px; background: var(--accent); color: var(--accent-ink); font-size: 20px; }
  .yt:hover img { opacity: 1; }
  :global(.yt-frame) { width: 100%; aspect-ratio: 16 / 9; border: 0; display: block; }
</style>
```

`src/components/project/HeroMedia.astro`:

```astro
---
import { Image } from 'astro:assets';
import type { CollectionEntry } from 'astro:content';
import YouTubeFacade from './YouTubeFacade.astro';
import { url } from '../../lib/url';

interface Props { hero: CollectionEntry<'projects'>['data']['hero'] }
const { hero } = Astro.props;
---
<figure class="hero-media">
  {hero.type === 'image' && <Image src={hero.src} alt={hero.alt} widths={[640, 960, 1280, 1600]} sizes="(max-width: 820px) 100vw, 700px" loading="eager" />}
  {hero.type === 'youtube' && <YouTubeFacade id={hero.id} title={hero.title} />}
  {hero.type === 'video' && (
    <video class="loop" src={url(hero.src)} poster={url(hero.poster)} autoplay muted loop playsinline preload="metadata"></video>
  )}
  {'caption' in hero && hero.caption && <figcaption>{hero.caption}</figcaption>}
</figure>
<script>
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const v of document.querySelectorAll<HTMLVideoElement>('video.loop')) { v.removeAttribute('autoplay'); v.pause(); v.controls = true; }
  }
</script>
<style>
  .hero-media { border: 1px solid var(--line); border-radius: 12px; overflow: hidden; background: var(--surface-2); }
  .hero-media :global(img), video { width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; }
  figcaption { font: 12px var(--font-mono); color: var(--muted); padding: 8px 12px; }
</style>
```

`src/components/project/ProjectNav.astro`:

```astro
---
import type { CollectionEntry } from 'astro:content';
import { url } from '../../lib/url';
interface Props { prev?: CollectionEntry<'projects'>; next?: CollectionEntry<'projects'> }
const { prev, next } = Astro.props;
---
<nav class="pnav" aria-label="More projects">
  {prev ? <a class="prev" href={url(`/projects/${prev.id}/`)}>← {prev.data.title}</a> : <span></span>}
  {next ? <a class="next" href={url(`/projects/${next.id}/`)}>{next.data.title} →</a> : <span></span>}
</nav>
<style>
  .pnav { display: flex; justify-content: space-between; gap: 16px; margin-top: 56px; padding-top: 20px; border-top: 1px solid var(--line); font-size: 14px; }
  a { text-decoration: none; color: var(--muted); }
  a:hover { color: var(--accent); }
  .next { text-align: right; }
</style>
```

- [ ] **Step 4: Dynamic route**

`src/pages/projects/[slug].astro`:

```astro
---
import { getCollection, render, type CollectionEntry } from 'astro:content';
import Base from '../../layouts/Base.astro';
import FactsBox from '../../components/project/FactsBox.astro';
import HeroMedia from '../../components/project/HeroMedia.astro';
import ProjectNav from '../../components/project/ProjectNav.astro';
import { neighbours, statusLabel } from '../../lib/projects';
import { url } from '../../lib/url';

export async function getStaticPaths() {
  const all = await getCollection('projects');
  return all.filter((p) => p.data.page).map((p) => ({ params: { slug: p.id }, props: { project: p, all } }));
}

interface Props { project: CollectionEntry<'projects'>; all: CollectionEntry<'projects'>[] }
const { project, all } = Astro.props;
const d = project.data;
const { Content } = await render(project);
const { prev, next } = neighbours(all, project.id);
---
<Base title={d.title} description={d.summary}>
  <article class="wrap project">
    <p class="crumb"><a href={url('/#projects')}>Projects</a> / {d.title}</p>
    <header class="title">
      <h1>{d.title}</h1>
      <span class="badge">{statusLabel(d.status)}</span>
    </header>
    <p class="sub">{d.summary}</p>

    <div class="top">
      <HeroMedia hero={d.hero} />
      <FactsBox data={d} />
    </div>

    <div class="prose"><Content /></div>

    {d.links.length > 0 && (
      <ul class="links">{d.links.map((l) => <li><a href={l.url} target="_blank" rel="noopener">{l.label} ↗</a></li>)}</ul>
    )}

    <ProjectNav prev={prev} next={next} />
  </article>
</Base>
<style>
  .project { padding-top: 40px; }
  .crumb { font: 12px var(--font-mono); color: var(--muted); margin-bottom: 14px; }
  .crumb a { color: var(--accent); text-decoration: none; }
  .title { display: flex; align-items: baseline; gap: 14px; flex-wrap: wrap; }
  h1 { font-size: clamp(34px, 5vw, 54px); }
  .badge { font: 500 11px var(--font-mono); border: 1px solid var(--accent); color: var(--accent); padding: 4px 9px; border-radius: 999px; letter-spacing: .06em; }
  .sub { color: var(--muted); font-size: 18px; margin: 10px 0 26px; max-width: 62ch; }
  .top { display: grid; grid-template-columns: 1.7fr 1fr; gap: 20px; }
  .prose { margin-top: 32px; max-width: 72ch; }
  .prose :global(h2) { font-size: 22px; margin: 28px 0 8px; }
  .prose :global(p) { color: var(--muted); margin-bottom: 12px; }
  .links { list-style: none; padding: 0; display: flex; gap: 18px; flex-wrap: wrap; margin-top: 28px; font-size: 14px; }
  .links a { color: var(--accent); }
  @media (max-width: 820px) { .top { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 5: Run and see it pass**

Run: `npm test`
Expected: all project, home, privacy and unit tests PASS.

- [ ] **Step 6: Commit**

```bash
git add src/components/project src/pages/projects tests/dist/project.test.ts
git commit -m "feat: project page template with facts box, hero media and YouTube facade"
```

---

### Task 6: Deep-dive components and FantasyNation content

**Files:**
- Create: `src/components/dive/Beats.astro`, `Figure.astro`, `BarChart.astro`, `Stat.astro`, `Learned.astro`
- Create: `src/components/diagrams/WarbandBrain.astro`
- Modify: `src/content/projects/fantasynation.mdx` (body only; keep frontmatter from Task 3)
- Test: `tests/dist/fantasynation.test.ts`

**Interfaces:**
- Consumes: `scaleBars`, `BarRow` (Task 2); project page `.prose` wrapper (Task 5). The wrapper's `max-width: 72ch` applies to the deep-dive too; deep-dive components set their own `max-width: none` where wider figures are needed.
- Produces: MDX components:
  - `<Beats problem design result />` (three strings)
  - `<Figure caption>` with default slot
  - `<BarChart rows: BarRow[] unit?: string label: string />`
  - `<Stat value label />`
  - `<Learned>` with default slot

- [ ] **Step 1: Failing test**

`tests/dist/fantasynation.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { loadPage } from './helpers';

const page = loadPage('/projects/fantasynation/');

describe('FantasyNation page', () => {
  it('names the Warband comparison in the summary', () => {
    expect(page.querySelector('.sub')?.text).toContain('Mount & Blade');
  });

  it('has goal and ownership sections', () => {
    const h2s = page.querySelectorAll('.prose h2').map((h) => h.text.trim());
    expect(h2s).toContain('The goal');
    expect(h2s).toContain('What I own');
  });

  it('has three deep-dives with jump links', () => {
    expect(page.querySelectorAll('.dive').length).toBe(3);
    const toc = page.querySelectorAll('.toc a').map((a) => a.getAttribute('href'));
    expect(toc).toEqual(['#warband-ai', '#disengage', '#worlds']);
  });

  it('deep-dive 01 has beats, a diagram and a bar chart from observer data', () => {
    const dive = page.querySelector('#warband-ai');
    expect(dive?.querySelectorAll('.beat').length).toBe(3);
    expect(dive?.querySelector('figure svg[role="img"]')).not.toBeNull();
    const bars = dive?.querySelectorAll('.bars li') ?? [];
    expect(bars.length).toBe(7);
    expect(bars[0].text).toContain('Raid');
    expect(bars[0].text).toContain('45.5%');
  });

  it('the diagram has an accessible title', () => {
    expect(page.querySelector('#warband-ai svg title')?.text).toContain('Warband brain');
  });
});
```

- [ ] **Step 2: Run and see it fail**

Run: `npm test`
Expected: FantasyNation tests FAIL.

- [ ] **Step 3: Deep-dive components**

`src/components/dive/Beats.astro`:

```astro
---
interface Props { problem: string; design: string; result: string }
const { problem, design, result } = Astro.props;
const beats = [['Problem', problem], ['Design', design], ['Result', result]];
---
<div class="beats">
  {beats.map(([k, v]) => <div class="beat"><p class="k">{k}</p><p>{v}</p></div>)}
</div>
<style>
  .beats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin: 18px 0 22px; max-width: none; }
  .beat { border: 1px solid var(--line); border-radius: 10px; padding: 16px; background: var(--surface); }
  .k { font: 500 11px var(--font-mono); color: var(--accent); letter-spacing: .1em; text-transform: uppercase; margin-bottom: 6px; }
  .beat p:last-child { font-size: 14px; color: var(--text); margin: 0; }
  @media (max-width: 760px) { .beats { grid-template-columns: 1fr; } }
</style>
```

`src/components/dive/Figure.astro`:

```astro
---
interface Props { caption: string }
const { caption } = Astro.props;
---
<figure class="fig"><slot /><figcaption>{caption}</figcaption></figure>
<style>
  .fig { border: 1px solid var(--line); border-radius: 12px; background: var(--surface); padding: 18px; margin: 0; }
  figcaption { font: 12px var(--font-mono); color: var(--muted); margin-top: 10px; }
</style>
```

`src/components/dive/BarChart.astro`:

```astro
---
import { scaleBars, type BarRow } from '../../lib/bars';
interface Props { rows: BarRow[]; unit?: string; label: string }
const { rows, unit = '%', label } = Astro.props;
const scaled = scaleBars(rows);
---
<ul class="bars" aria-label={label}>
  {scaled.map((r) => (
    <li>
      <span class="l">{r.label}</span>
      <span class="t" aria-hidden="true"><i style={`width:${r.width.toFixed(1)}%`}></i></span>
      <span class="v">{r.value}{unit}</span>
    </li>
  ))}
</ul>
<style>
  .bars { list-style: none; padding: 0; }
  li { display: grid; grid-template-columns: 90px 1fr 52px; gap: 10px; align-items: center; font-size: 13px; margin: 6px 0; }
  .t { height: 12px; background: var(--surface-2); border-radius: 3px; overflow: hidden; }
  .t i { display: block; height: 100%; background: var(--accent); border-radius: 3px; }
  .v { font: 12px var(--font-mono); color: var(--muted); text-align: right; }
</style>
```

`src/components/dive/Stat.astro`:

```astro
---
interface Props { value: string; label: string }
const { value, label } = Astro.props;
---
<div class="stat"><b>{value}</b><span>{label}</span></div>
<style>
  .stat { padding-top: 14px; margin-top: 14px; border-top: 1px solid var(--line); }
  b { font: 650 28px var(--font-head); display: block; }
  span { font-size: 12px; color: var(--muted); }
</style>
```

`src/components/dive/Learned.astro`:

```astro
<aside class="learned"><b>What I learned:</b> <slot /></aside>
<style>
  .learned { margin-top: 22px; border-left: 2px solid var(--accent); padding: 4px 0 4px 16px; color: var(--muted); }
  b { color: var(--text); }
</style>
```

- [ ] **Step 4: Warband brain diagram**

`src/components/diagrams/WarbandBrain.astro`:

```astro
<svg role="img" aria-labelledby="wb-title wb-desc" viewBox="0 0 440 250" width="100%" font-family="Inter, sans-serif" font-size="12">
  <title id="wb-title">Warband brain decision diagram</title>
  <desc id="wb-desc">Decide() branches to Safety when a threat is seen, otherwise to Ambition. Safety holds Flee and Defend. Ambition holds Patrol, Raid, Hunt and Siege with multiplied scores and Patrol as the idle floor. Interrupt order: safety, flee, raid, defense, opportunity.</desc>
  <defs><marker id="wb-ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#a39a8b"/></marker></defs>
  <rect x="160" y="10" width="120" height="34" rx="6" fill="#211e1a" stroke="#e0a458"/>
  <text x="220" y="32" fill="#ece6da" text-anchor="middle" font-weight="600">Decide()</text>
  <path d="M200 44 L110 82" stroke="#a39a8b" marker-end="url(#wb-ar)"/>
  <path d="M240 44 L330 82" stroke="#a39a8b" marker-end="url(#wb-ar)"/>
  <text x="120" y="66" fill="#c9785b" font-size="11">threat seen</text>
  <text x="300" y="66" fill="#a39a8b" font-size="11">otherwise</text>
  <rect x="30" y="84" width="160" height="34" rx="6" fill="#2a1a14" stroke="#c9785b"/>
  <text x="110" y="106" fill="#ece6da" text-anchor="middle" font-weight="600">SAFETY</text>
  <rect x="250" y="84" width="160" height="34" rx="6" fill="#18201a" stroke="#8fb08a"/>
  <text x="330" y="106" fill="#ece6da" text-anchor="middle" font-weight="600">AMBITION</text>
  <g font-size="11" fill="#ece6da">
    <rect x="30" y="134" width="74" height="26" rx="5" fill="#211e1a" stroke="#2e2a24"/><text x="67" y="151" text-anchor="middle">Flee</text>
    <rect x="116" y="134" width="74" height="26" rx="5" fill="#211e1a" stroke="#2e2a24"/><text x="153" y="151" text-anchor="middle">Defend</text>
    <rect x="250" y="134" width="74" height="26" rx="5" fill="#211e1a" stroke="#2e2a24"/><text x="287" y="151" text-anchor="middle">Patrol</text>
    <rect x="336" y="134" width="74" height="26" rx="5" fill="#211e1a" stroke="#2e2a24"/><text x="373" y="151" text-anchor="middle">Raid</text>
    <rect x="250" y="168" width="74" height="26" rx="5" fill="#211e1a" stroke="#2e2a24"/><text x="287" y="185" text-anchor="middle">Hunt</text>
    <rect x="336" y="168" width="74" height="26" rx="5" fill="#211e1a" stroke="#2e2a24"/><text x="373" y="185" text-anchor="middle">Siege</text>
  </g>
  <text x="330" y="214" fill="#a39a8b" font-size="10.5" text-anchor="middle">scores multiply · patrol is the idle floor</text>
  <text x="30" y="214" fill="#a39a8b" font-size="10.5">interrupt order:</text>
  <text x="30" y="232" fill="#e0a458" font-size="10.5" font-family="JetBrains Mono, monospace">safety › flee › raid › defense › opportunity</text>
</svg>
```

- [ ] **Step 5: FantasyNation body**

Replace everything after the closing `---` of `src/content/projects/fantasynation.mdx` with the block below. Text inside `<Learned>` and the deep-dive 01 problem statement are drafts pending spec open items O3/O4; the before/after stat is left out until O2 is answered.

```mdx
import Beats from '../../components/dive/Beats.astro';
import Figure from '../../components/dive/Figure.astro';
import BarChart from '../../components/dive/BarChart.astro';
import Stat from '../../components/dive/Stat.astro';
import Learned from '../../components/dive/Learned.astro';
import WarbandBrain from '../../components/diagrams/WarbandBrain.astro';

## The goal

The greatest open-world sandbox I can build: a living fantasy world where kingdoms raid, feud and go to war on their own, and the player carves out a place in it, from sellsword to ruler. Nothing is scripted, so every generated world plays out differently.

## What I own

Every system, from world generation to politics, world-map AI and tactical battles, plus the tools I use to measure them: an AI observer, a battle benchmark and debug presets.

<nav class="toc" aria-label="Deep dives">
  <a href="#warband-ai"><b>01</b> Reactive warband AI</a>
  <a href="#disengage"><b>02</b> Battle disengage rework</a>
  <a href="#worlds"><b>03</b> Generated worlds</a>
</nav>

<section class="dive" id="warband-ai">

<p class="dive-kicker">✦ Deep dive 01 ✦</p>

## Warbands that choose, and an observer that checks them

Every AI warband weighs safety against ambition. To tune that balance without guessing, I built a headless observer that runs 120 in-game days and reports where warbands actually spend their time.

<Beats
  problem="Watching playtests one at a time couldn't show how the whole world's warbands behaved."
  design="Safety (flee, defend) always beats ambition (patrol, raid, hunt, siege). Ambition uses multiplied scores, and a fixed order of interrupts decides when to re-think."
  result="Measurable behaviour: every change is compared before and after across a whole simulated world."
/>

<div class="figs">
  <Figure caption="Fig 1: the warband brain. Safety always wins; ambition runs until its dwell ends.">
    <WarbandBrain />
  </Figure>
  <Figure caption="Fig 2: share of warband-days per action over a 120-day observer run (193 AI warbands).">
    <BarChart label="Share of warband-days per action" rows={[
      { label: 'Raid', value: 45.5 },
      { label: 'Patrol', value: 18.1 },
      { label: 'Pillaging', value: 9.4 },
      { label: 'Hunt', value: 8.4 },
      { label: 'Battle', value: 4.7 },
      { label: 'Flee', value: 3.3 },
      { label: 'Defend', value: 1.2 },
    ]} />
    <Stat value="193" label="AI warbands observed in one run" />
  </Figure>
</div>

<Learned>Watching a playtest tells you something feels off; telemetry tells you where.</Learned>

</section>

<section class="dive" id="disengage">

<p class="dive-kicker">✦ Deep dive 02 ✦</p>

## Battle disengage rework

When one side pulled back from a fight, the enemy froze and re-formed instead of chasing. That killed the tension of a retreat.

<Beats
  problem="Disengaging froze the enemy: its soldiers held position and re-formed, so retreats were free."
  design="The enemy now follows and presses. Its soldiers step out of the lock, and a unit locked only with disengagers chases its partner."
  result="Verified with the battle benchmark's determinism hashes, so the change can't silently alter other fights."
/>

</section>

<section class="dive" id="worlds">

<p class="dive-kicker">✦ Deep dive 03 ✦</p>

## Generated worlds

Every seed builds a new continent. Biomes follow moisture, forests slow movement, and settlements choose the best walkable spot they can find, so geography shapes where wars happen.

</section>
```

Add these styles to `src/pages/projects/[slug].astro` inside its `<style>` block (they style MDX markup in `.prose`):

```css
  .prose :global(.toc) { display: flex; gap: 10px; flex-wrap: wrap; margin: 28px 0 8px; }
  .prose :global(.toc a) { font: 500 13px var(--font-body); color: var(--text); border: 1px solid var(--line); border-radius: 999px; padding: 6px 14px; text-decoration: none; }
  .prose :global(.toc b) { color: var(--accent); font: 500 11px var(--font-mono); margin-right: 6px; }
  .prose :global(.dive) { max-width: var(--max); margin-top: 48px; }
  .prose :global(.dive h2) { font-size: clamp(26px, 3.5vw, 32px); }
  .prose :global(.dive-kicker) { font: 500 12px var(--font-mono); color: var(--accent); letter-spacing: .14em; text-transform: uppercase; }
  .prose :global(.figs) { display: grid; grid-template-columns: 1.2fr 1fr; gap: 16px; }
  .prose:has(.dive) { max-width: none; }
  @media (max-width: 820px) { .prose :global(.figs) { grid-template-columns: 1fr; } }
```

- [ ] **Step 6: Run and see it pass**

Run: `npm test`
Expected: all tests PASS.

- [ ] **Step 7: Commit**

```bash
git add src/components/dive src/components/diagrams src/content/projects/fantasynation.mdx "src/pages/projects/[slug].astro" tests/dist/fantasynation.test.ts
git commit -m "feat: deep-dive components and FantasyNation flagship content"
```

---

### Task 7: About page

**Files:**
- Create: `src/pages/about.astro`
- Test: `tests/dist/about.test.ts`

**Interfaces:**
- Consumes: `Base`, `Ornament`, `site`.

- [ ] **Step 1: Failing test**

`tests/dist/about.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { loadPage } from './helpers';

const page = loadPage('/about/');

describe('about page', () => {
  it('has the heading and role', () => {
    expect(page.querySelector('h1')?.text).toContain('About');
    expect(page.text).toContain('Technical Designer');
  });
  it('lists experience including Somatoform and Amplifier Studios', () => {
    const items = page.querySelectorAll('.timeline li').map((li) => li.text);
    expect(items.some((t) => t.includes('Somatoform'))).toBe(true);
    expect(items.some((t) => t.includes('Amplifier Studios'))).toBe(true);
    expect(items.some((t) => t.includes('Wanderword'))).toBe(true);
    expect(items.some((t) => t.includes('Floofcorp'))).toBe(true);
  });
  it('mentions the company and the ENnie', () => {
    expect(page.text).toContain('since 2019');
    expect(page.text).toContain('ENnie');
  });
  it('lists education', () => {
    expect(page.text).toContain('FutureGames');
    expect(page.text).toContain('Changemaker');
  });
});
```

- [ ] **Step 2: Run and see it fail**

Run: `npm test`
Expected: FAIL, `dist/about/index.html` missing.

- [ ] **Step 3: Page**

`src/pages/about.astro`:

```astro
---
import Base from '../layouts/Base.astro';
import Ornament from '../components/Ornament.astro';
import { site } from '../data/site';

const work = [
  { when: '2024 – now', where: 'Somatoform', what: 'On-call programmer, Radiant Elusion' },
  { when: '2024', where: 'Floofcorp', what: 'Designer and junior producer (Unreal Engine)' },
  { when: '2023', where: 'Amplifier Studios (Embracer Group)', what: 'Lead programmer: designed and built systems for a prototype' },
  { when: '2021 – 2022', where: 'Wanderword', what: "Content designer: lead programmer on Bard's Tale, UI/UX on Pathfinder: Shardfall" },
];
const education = [
  { when: '2022 – 2025', where: 'FutureGames', what: 'Game Programming' },
  { when: '2019 – 2021', where: 'Changemaker', what: 'Indie Game Development' },
  { when: '2012 – 2015', where: 'NTI Luleå', what: 'Technical Programme' },
];
const skills = ['Unreal Engine', 'Unity', 'C++', 'C#', 'Blender', 'Substance Painter', 'Git', 'Perforce', 'Jira', 'Confluence'];
---
<Base title="About" description={`About ${site.name}, ${site.role} in ${site.location}.`}>
  <div class="wrap about">
    <p class="kicker">{site.role} · {site.location}</p>
    <h1>About</h1>
    <div class="bio">
      <p>I'm a technical designer who likes a hard problem and a good team. I design systems, then build them myself, in Unreal, Unity or an engine of my own.</p>
      <p>I started in tabletop: as lead adventure designer and co-author of <i>Under the Cover of Stars</i> I won a 2023 ENnie Award (Gold, Best Organized Play). Since then I've shipped an audio-only game on Alexa, built UI for a Pathfinder adventure, led programming on student and studio prototypes, and I'm now building FantasyNation, a fully simulated fantasy sandbox.</p>
      <p>I've also run my own company since 2019.</p>
    </div>

    <Ornament label="Experience" />
    <ul class="timeline">{work.map((w) => <li><span class="when">{w.when}</span><b>{w.where}</b><span class="what">{w.what}</span></li>)}</ul>

    <Ornament label="Education" />
    <ul class="timeline">{education.map((w) => <li><span class="when">{w.when}</span><b>{w.where}</b><span class="what">{w.what}</span></li>)}</ul>

    <Ornament label="Tools" />
    <ul class="skills">{skills.map((s) => <li>{s}</li>)}</ul>

    <p class="langs">Swedish (native) · English (fluent)</p>
  </div>
</Base>
<style>
  .about { padding-top: 56px; }
  h1 { font-size: clamp(34px, 5vw, 54px); margin: 10px 0 20px; }
  .bio { max-width: 64ch; }
  .bio p { color: var(--muted); font-size: 17px; margin-bottom: 14px; }
  .timeline { list-style: none; padding: 0; }
  .timeline li { display: grid; grid-template-columns: 130px 1fr; column-gap: 20px; padding: 12px 0; border-bottom: 1px solid var(--line); }
  .when { font: 12px var(--font-mono); color: var(--accent); grid-row: span 2; padding-top: 3px; }
  .what { color: var(--muted); font-size: 14px; }
  .skills { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
  .skills li { font: 500 12px var(--font-mono); color: var(--muted); border: 1px solid var(--line); padding: 4px 10px; border-radius: 5px; }
  .langs { margin-top: 24px; color: var(--muted); font-size: 14px; }
  @media (max-width: 560px) { .timeline li { grid-template-columns: 1fr; } .when { grid-row: auto; } }
</style>
```

- [ ] **Step 4: Run and see it pass**

Run: `npm test`
Expected: all tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/pages/about.astro tests/dist/about.test.ts
git commit -m "feat: about page with bio, experience, education and tools"
```

---

### Task 8: FantasyNation media capture

**Files:**
- Overwrite: `src/assets/projects/fantasynation/hero.png`, `thumb.png` (replacing the Task 3 placeholders)
- Create: `src/assets/projects/fantasynation/worldgen-moisture.png`, `battle.png`
- Create (optional, if Jens records a clip): `public/media/fantasynation/loop.mp4`, `public/media/fantasynation/loop-poster.jpg`
- Modify: `src/content/projects/fantasynation.mdx` (frontmatter `hero`, `thumb`; deep-dive 02/03 figures)

**Interfaces:**
- Consumes: FantasyNation build at `/home/frosty/GameDev/FantasyNation2D2` (read-only: never modify that repo). Snapshot flags from its `docs/claude/flags.md`.

- [ ] **Step 1: Capture stills with the game's snapshot mode**

Run from `/home/frosty/GameDev/FantasyNation2D2` (writes into the portfolio repo; replace `$PORTFOLIO` with its absolute path):

```bash
H="dotnet run -c Release --project src/Hosts/FantasyNation.Host.MonoGame --"
$H --skip-menu --days 30 --tint --snapshot "$PORTFOLIO/src/assets/projects/fantasynation/hero.png"
$H --skip-menu --debug-view Moisture --snapshot "$PORTFOLIO/src/assets/projects/fantasynation/worldgen-moisture.png"
$H --battle allies --battle-seconds 8 --zoom 6 --snapshot "$PORTFOLIO/src/assets/projects/fantasynation/battle.png"
cp "$PORTFOLIO/src/assets/projects/fantasynation/hero.png" "$PORTFOLIO/src/assets/projects/fantasynation/thumb.png"
```

Expected: four PNGs exist. Open each and check it shows something readable; if the world map is too zoomed in, add `--zoom 1` (or another value) and retake.

- [ ] **Step 2: (Optional) Video loop**

Jens records 15–25 s of world map → battle with OBS (Pop!_OS desktop sessions may be Wayland, where ffmpeg's `x11grab` does not work). Then compress:

```bash
ffmpeg -i raw.mkv -t 20 -vf "scale=1280:-2,fps=30" -an -c:v libx264 -preset slow -crf 28 -movflags +faststart public/media/fantasynation/loop.mp4
ffmpeg -i public/media/fantasynation/loop.mp4 -frames:v 1 -q:v 4 public/media/fantasynation/loop-poster.jpg
ls -lh public/media/fantasynation/
```

Expected: `loop.mp4` ≤ 2 MB. If larger, raise `-crf` to 30–32 and re-run.

- [ ] **Step 3: Point content at real media**

In `fantasynation.mdx` frontmatter, use the video hero if Step 2 was done:

```yaml
hero:
  type: video
  src: /media/fantasynation/loop.mp4
  poster: /media/fantasynation/loop-poster.jpg
  caption: World map to battle, captured from the alpha build
thumb: ../../assets/projects/fantasynation/thumb.png
```

otherwise:

```yaml
hero:
  type: image
  src: ../../assets/projects/fantasynation/hero.png
  alt: FantasyNation world map with territory tint, 30 days into a generated world
thumb: ../../assets/projects/fantasynation/thumb.png
```

In the MDX body add `import { Image } from 'astro:assets';`, `import battleImg from '../../assets/projects/fantasynation/battle.png';` and `import moistureImg from '../../assets/projects/fantasynation/worldgen-moisture.png';` to the import block, then add before `</section>` of `#disengage`:

```mdx
<Figure caption="Fig 3: the allies debug battle, 8 seconds in.">
  <Image src={battleImg} alt="Top-down tactical battle: the player's warband and an AI ally against a larger orc host" widths={[640, 1100]} sizes="(max-width: 820px) 100vw, 1000px" />
</Figure>
```

and before `</section>` of `#worlds`:

```mdx
<Figure caption="Fig 4: the moisture debug view that drives biome placement.">
  <Image src={moistureImg} alt="Generated continent coloured by moisture, from dry to wet" widths={[640, 1100]} sizes="(max-width: 820px) 100vw, 1000px" />
</Figure>
```


- [ ] **Step 4: Run tests**

Run: `npm test`
Expected: all PASS. (The FantasyNation `.hero-media` test passes for both image and video heroes.)

- [ ] **Step 5: Commit**

```bash
git add src/assets/projects/fantasynation public/media src/content/projects/fantasynation.mdx
git commit -m "feat: real FantasyNation captures on the flagship page"
```

---

### Task 9: Page weight and phone-width checks

**Files:**
- Test: `tests/dist/weight.test.ts`

**Interfaces:**
- Consumes: `loadPage`, `DIST` (Task 1).

- [ ] **Step 1: Write the weight test**

`tests/dist/weight.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadPage, readDist, DIST } from './helpers';

const LIMIT = 1.5 * 1024 * 1024;

function localAssetBytes(route: string): number {
  const page = loadPage(route);
  const refs = new Set<string>();
  for (const el of page.querySelectorAll('img[src], script[src], link[rel="stylesheet"][href], video[poster]')) {
    const ref = el.getAttribute('src') ?? el.getAttribute('href') ?? el.getAttribute('poster');
    if (ref && ref.startsWith('/')) refs.add(ref.split('?')[0]);
  }
  for (const img of page.querySelectorAll('img[srcset]')) {
    // the browser picks one candidate; count the largest as the worst case
    const cands = img.getAttribute('srcset')!.split(',').map((c) => c.trim().split(/\s+/)[0]);
    const last = cands[cands.length - 1];
    if (last?.startsWith('/')) { refs.delete(img.getAttribute('src') ?? ''); refs.add(last.split('?')[0]); }
  }
  let total = Buffer.byteLength(readDist(route));
  for (const r of refs) {
    const file = join(DIST, decodeURIComponent(r));
    if (existsSync(file)) total += statSync(file).size;
  }
  return total;
}

describe('page weight', () => {
  it('home page first load is at most 1.5 MB', () => {
    const bytes = localAssetBytes('/');
    expect(bytes, `${(bytes / 1024).toFixed(0)} KB`).toBeLessThanOrEqual(LIMIT);
  });
});
```

- [ ] **Step 2: Run it**

Run: `npm test`
Expected: PASS. If it fails, reduce the `widths` arrays in `ProjectCard.astro`/`FeaturedTile.astro` (e.g. drop the largest width) and re-run.

- [ ] **Step 3: Phone-width check (manual, with the preview)**

Run: `npm run build && npm run preview`

Open `http://localhost:4321/`, `/projects/fantasynation/`, `/projects/bards-tale/` and `/about/` at 360 px and 375 px wide (browser dev tools device mode, or the Claude browser pane's mobile preset). On each, run in the console:

```js
document.documentElement.scrollWidth <= window.innerWidth
```

Expected: `true` on every page, and nothing visibly clipped. Fix any overflow in the component's `<style>` (usually a grid that needs a `@media (max-width: …)` single-column rule) and re-check.

- [ ] **Step 4: Commit**

```bash
git add tests/dist/weight.test.ts
git commit -m "test: home page weight budget"
```

---

### Task 10: Deploy to GitHub Pages

**Files:**
- Create: `.github/workflows/deploy.yml`
- Create: `README.md`

**Interfaces:**
- Consumes: `npm test` (Tasks 1–9), env `SITE_URL` and `BASE_PATH` read by `astro.config.mjs`.

- [ ] **Step 1: Workflow**

`.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    env:
      SITE_URL: https://${{ github.repository_owner }}.github.io
      # "<owner>.github.io" repos serve at the root; any other repo name serves under /<repo>/
      BASE_PATH: ${{ endsWith(github.event.repository.name, '.github.io') && '/' || format('/{0}/', github.event.repository.name) }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Note: the dist tests assert root-relative hrefs like `/projects/fantasynation/`. If the repo is not `<owner>.github.io`, those href assertions need the base prefix; prefer the `<owner>.github.io` repo name (Task 0, Step 3).

- [ ] **Step 2: README**

`README.md`:

````markdown
# Portfolio

Jens Sundqvist's Technical Designer portfolio. Astro static site, deployed to GitHub Pages on every push to `main`.

## Develop

```bash
npm install
npm run dev        # http://localhost:4321
npm test           # build + all tests
```

## Edit content

- Site-wide copy: `src/data/site.ts`
- Projects: one file each in `src/content/projects/`. Frontmatter fills the card and facts box; the body is the page.
- Images: `src/assets/projects/<slug>/`. Video loops: `public/media/<slug>/`.
- Publish the CV: add a phone-free `public/cv.pdf`, then set `cvAvailable: true` in `src/data/site.ts`.
````

- [ ] **Step 3: Verify locally with a base path**

Run: `BASE_PATH=/portfolio/ npm run build && grep -o 'href="/portfolio/about/"' dist/index.html | head -1`
Expected: `href="/portfolio/about/"` (proves links respect the base path). Then run `npm test` without the variable and expect PASS.

- [ ] **Step 4: Commit**

```bash
git add .github/workflows/deploy.yml README.md
git commit -m "ci: build, test and deploy to GitHub Pages"
```

- [ ] **Step 5: Push (Jens approves first)**

Jens creates the empty GitHub repo `<username>.github.io`, enables Settings → Pages → Source: GitHub Actions, and confirms. Then:

```bash
git remote add origin https://github.com/<username>/<username>.github.io.git
git push -u origin main
```

Expected: the Deploy workflow passes and the site is live at `https://<username>.github.io/`.

---

## After this plan

Separate follow-up work, not part of this plan:

- One interview per older project, then rewrite its MDX body with deep-dives and redrawn diagrams (spec §7, build step 5).
- Real thumbnails and hero media for older projects from Jens's trailers and screenshots.
- Phone-free public CV (spec §7 CV), then `cvAvailable: true`.
- Resolve spec open items O1–O9; O2 adds the before/after `<Stat>` to deep-dive 01.
