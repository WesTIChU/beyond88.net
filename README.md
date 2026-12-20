# Beyond 88
A lifelong, retro personal site built with Astro's static output and Islands architecture.
Pages and navigation are rendered to static HTML, with small Preact islands for the live UK clock and guestbook. Only the guestbook uses a database; the journal and page copy remain Markdown.

## Run locally
```sh
npm ci
npm run dev
npm run build
```
For ChatGPT Sites, `npm run build` generates static Astro pages and a Worker entry point for the guestbook. For Cloudflare Pages, use `npm run build:static` and output directory `dist`; the supplied Pages Function handles the guestbook API. Bind a D1 database named `DB` and apply `drizzle/0000_guestbook.sql` once. A purely static host can serve the journal but cannot accept guestbook entries.

## Write an article
1. Copy `templates/article.md` to `src/content/journal/my-article.md`.
2. Fill in the front matter and write the article below it in Markdown.
3. Set `draft: false` when it is ready.
4. Rebuild or push your changes through your hosting pipeline.

Required front matter: `title`, `date` (publication date), `summary`. Optional: `topic` (defaults to Journal), `era` (subject year, defaults to publication year), `image` (omit for text-only posts), `imageAlt`, `gallery` (an array of image paths), `gallery1`, `gallery2`, `galleryAlt1`, `galleryAlt2`, `tags`, `draft`, `sample`.

To include a thumbnail, put a photo in `public/images/` and set `image: "/images/example.jpg"`. Built-in example images use `console`, `vhs`, `web` or `pc`. Markdown body images use normal Markdown syntax. The filename defines the article URL. Keep existing filenames stable so old links continue working.

The homepage, journal and time capsule generate automatically from non-draft Markdown entries; no HTML edits needed. The Projects and Old Web sections use the corresponding `topic` value. The initial entries and images are illustrative examples, not factual personal recollections; replace them with your own.

## Layout
- `src/content/journal/`: articles
- `src/content.config.ts`: validated Markdown metadata
- `src/layouts/Base.astro`: shared header and layout
- `src/components/LiveClock.tsx`: a hydrated island
- `src/styles/global.css`: the retro theme

## Edit any page

All standalone page copy and navigation are now driven by Markdown in `src/content/pages/`:

- `index.md`: home page heading, text and sample note.
- `about.md`: About page text.
- `journal.md`: journal heading and introductory text.
- `timeline.md`: timeline introduction and year-page headings.
- `projects.md`: project page text and article topic filter.
- `old-web.md`: old-web page text, links and article topic filter.
- `guestbook.md`: guestbook introduction and navigation.

To add another page, copy `templates/page.md` to `src/content/pages/my-page.md`. Its URL becomes `/my-page/` automatically. Add `navLabel` and `navOrder` to include it in the menu. Use `layout: entries` with an optional `topic` to create a new article listing. Keep existing filenames stable. The paths `/journal/<article>` and `/timeline/<year>` are reserved for generated pages.

Edit sidebar copy and interests via the Markdown files in `src/content/sidebar/`, and site title, tagline, copyright and footer wording via the front matter in `src/content/site/settings.md`. The graphical Beyond 88 wordmark and CSS are part of the visual theme, not Markdown content. Astro supplies page layouts, the automatic lists, and the live clock; no HTML editing is needed for the site's written content.

### Homepage pagination

Set `pageSize: 6` in `src/content/pages/index.md` to choose how many posts appear on each homepage archive page. Astro generates `/`, `/page/2/`, `/page/3/`, etc. automatically from non-draft entries in newest-first order. Pagination is hidden when everything fits on one page. The complete Journal remains a separate view. The `/page/<number>/` paths are reserved for homepage pagination; navigation is plain HTML.

## Guestbook

Visitors can sign with a name, optional location and website, and message. Entries are stored in D1, not Markdown or browser storage. The form has a honeypot field, length and URL checks, and a short per-name posting cooldown. Entries appear immediately; there is no automatic moderation. Before opening the site to the public, consider adding moderation and stronger anti-spam protection. To remove an entry, configure a private runtime secret `GUESTBOOK_ADMIN_KEY`, then send an authenticated DELETE request to `/api/guestbook?id=ENTRY_ID` with the secret as a Bearer token. Never put that secret in client code.

## Article contents
Individual articles replace the Interests panel with automatically generated On This Page links, keeping About this site and Time capsule. Markdown level-two and level-three headings become quick links to their corresponding sections. The homepage keeps its original sidebar. The article contents are hidden on narrow mobile screens.
