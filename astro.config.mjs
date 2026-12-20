import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://skilandhouse.com.ua',
  redirects: { '/': '/ua/', '/uk': '/ua/' },
});
