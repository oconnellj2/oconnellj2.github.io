# Howdy!

> a website about nothing...

The source for [oconnellj2.github.io](https://oconnellj2.github.io), built with React, Vite, Tailwind CSS and shadcn/ui.

## Develop

You need the Node.js version in [.nvmrc](.nvmrc).

```bash
npm ci
npm run dev
```

## Test

```bash
npx playwright install chromium --only-shell
npm run lint
npm test
```

The tests build the site and check it in a browser. To check a deployed copy instead, set its address:

```bash
BASE_URL=https://oconnellj2.github.io npm test
```

## Deploy

Every push to `main` is tested and then published to GitHub Pages by [the workflow](.github/workflows/site.yml).

## Contact

[James O'Connell](https://github.com/oconnellj2), [jdo.info@pm.me](mailto:jdo.info@pm.me)
