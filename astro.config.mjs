import { defineConfig } from 'astro/config';

// Сайт публікується на GitHub Pages у підпапці /skiland-house.
// Для власного домену: site — домен, base — порожній рядок
const base = '/skiland-house';

export default defineConfig({
  site: 'https://nastidesign15.github.io',
  base,
  redirects: { '/': `${base}/ua/`, '/uk': `${base}/ua/` },
});
