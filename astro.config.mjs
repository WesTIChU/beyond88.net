import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
export default defineConfig({
  site: 'https://beyond88.net',
  trailingSlash: 'always',
  output: 'static',
  integrations: [preact(), sitemap()]
});
