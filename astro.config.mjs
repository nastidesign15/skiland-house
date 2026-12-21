import { defineConfig } from 'astro/config';

// Сайт публікується на хостингу ukraine.com.ua за адресою https://skilandhouse.com.ua (у корені домену).
// Якщо сайт колись житиме в підпапці, base — її назва, напр. '/skiland-house'
const base = '';

export default defineConfig({
  site: 'https://skilandhouse.com.ua',
  base,
  redirects: { '/': `${base}/ua/`, '/uk': `${base}/ua/` },
});
