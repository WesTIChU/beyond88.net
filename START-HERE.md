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

## Cloudflare Pages
For a Git-based Pages project, set the build command to `npm run build:static` and the output directory to `dist`. The repository root contains the Pages Function in `functions/api/guestbook.js`. For persistent guestbook signing, create a D1 database, apply `drizzle/0000_guestbook.sql` once, and bind the database to the Pages project as `DB`. Existing hosted guestbook rows are not included in this source export. Do not expose admin secrets in source.

You can use the prebuilt `dist/` files on a static host for reading the journal, but the guestbook requires a running backend and D1 database.

The export intentionally omits ChatGPT-specific project identity, Git history, dependencies and any runtime credentials. No live hosting settings have been changed.

See README.md for Markdown editing and guestbook configuration.
