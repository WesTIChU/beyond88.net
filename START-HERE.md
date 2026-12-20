# Beyond 88 — portable website backup

Exported 20 December 2026. This archive contains the Astro project, current Markdown content, all local artwork, templates, and prebuilt static HTML/CSS/JS in `dist/`.

## Run on your computer
From the extracted beyond88 directory:

```bash
npm ci
npm run dev
```

Open the local URL printed by Astro. To rebuild the static site:

```bash
npm run build:static
```

## Cloudflare Workers
For a Git-based Workers project, set the build command to `npm run build` and the deploy command to `npx wrangler deploy`. The root `wrangler.jsonc` serves the Astro `dist/` output through Static Assets and binds the Worker APIs to a D1 database named `DB`. Create the database, apply all migrations in `drizzle/`, and configure the database ID before deploying. Do not expose admin secrets in source.

You can use the prebuilt `dist/` files on a static host for reading the journal, but the guestbook requires a running backend and D1 database.

The export omits Git history, dependencies and any runtime credentials. No live hosting settings have been changed.

See README.md for Markdown editing and guestbook configuration.
