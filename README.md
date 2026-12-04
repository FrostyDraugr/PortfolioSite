# Portfolio

Jens Sundqvist's Technical Designer portfolio. Astro static site, deployed to GitHub Pages on every push to `main`.

## Develop

Requires Node >= 22 (24 recommended).

```bash
npm install
npm run dev        # http://localhost:4321
npm test           # build + all tests
```

## Edit content

- Site-wide copy: `src/data/site.ts`
- Projects: one file each in `src/content/projects/`. Frontmatter fills the card and facts box; the body is the page.
- Images: `src/assets/projects/<slug>/`. The current images are generated grey placeholders (`node tools/make-placeholders.mjs` recreates any that are missing); replace them with real captures, keeping the filenames, and update the matching alt text in the project frontmatter. Static files such as the favicon live in `public/`.
- Publish the CV: add a phone-free `public/cv.pdf`, then set `cvAvailable: true` in `src/data/site.ts`.

## Deploy

Pushes to `main` build and deploy through GitHub Actions.

- In the repo, go to Settings → Pages → Source: GitHub Actions.
- Name the GitHub repo `<owner>.github.io` to serve from the root. For any other repo name the workflow sets `BASE_PATH` to `/repo/`; the site and the tests both honour it (try `BASE_PATH=/portfolio/ npm test`).

## Before first push

The existing commits carry a personal email address as author and committer. Before pushing to a public repo:

1. Set `git config user.email` to your GitHub no-reply address (see GitHub → Settings → Emails).
2. Rewrite the existing commits so author and committer use that address and your name, for example with `git rebase --root --exec 'git commit --amend --no-edit --reset-author'` or `git filter-repo --mailmap`.
3. Check `git log --format='%an <%ae> %cn <%ce>'` shows only the no-reply address.
