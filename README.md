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
