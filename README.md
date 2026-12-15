# oconnellj2.github.io

A personal website with a few small tools: [oconnellj2.github.io](https://oconnellj2.github.io)

Built with React, Vite, Tailwind CSS and shadcn/ui.

## Develop

Use the Node.js version in [.nvmrc](.nvmrc).

```bash
npm ci
npx playwright install --only-shell chromium firefox webkit
npm run dev    # local server
npm run lint   # lint and formatting
npm test       # build, then test on desktop and phone browsers
```

To test the live site instead of a local build:

```bash
BASE_URL=https://oconnellj2.github.io npm test
```

## Deploy

Pushing to `main` runs [the workflow](.github/workflows/site.yml), which tests the site and publishes it to GitHub Pages.
