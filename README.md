# oconnellj2.github.io

A personal website with a few small tools: [oconnellj2.github.io](https://oconnellj2.github.io)

Built with React, Vite, Tailwind CSS and shadcn/ui.

## Develop

Use the Node.js version in [.nvmrc](.nvmrc).

```bash
npm ci
npx playwright install --only-shell chromium firefox webkit
npm run dev    # local server
npm run lint   # types, lint and formatting, also run before each commit
npm test       # build, then test on desktop and phone browsers
```

To test the live site instead of a local build:

```bash
BASE_URL=https://oconnellj2.github.io npm test
```

## Link previews

Each project page has its own image for chat apps and social sites. After a change to how a page looks, make them again:

```bash
npm run build && npm run preview   # in one terminal
node scripts/preview-images.ts     # in another
```

## Deploy

Pushing to `main` runs [the workflow](.github/workflows/site.yml), which builds the site once, tests that build in four browsers at the same time, and publishes it to GitHub Pages. It then waits for the new version to appear and tests the live site. If that last check fails, the new version stays up and GitHub emails the owner.

On the 1st and 15th of each month the same workflow updates the dependencies within their current major versions. If the tests pass, it commits and publishes the result. If they fail, nothing changes and GitHub emails the owner. Major versions need a manual upgrade.
