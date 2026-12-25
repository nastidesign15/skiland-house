// Карта сайту для Google. Нову сторінку додати в pages
import type { APIRoute } from 'astro';
import { slugs, withBase } from '../languages';

const pages = ['/', '/privacy-policy/', '/public-offer/'];

export const GET: APIRoute = ({ site, url }) => {
  const urlFor = (code: keyof typeof slugs, page: string) => new URL(withBase(`/${slugs[code]}${page}`), site ?? url).href;
  const codes = Object.keys(slugs) as (keyof typeof slugs)[];
  // Дата публікації: сайт оновлюється лише під час збірки
  const lastmod = new Date().toISOString().slice(0, 10);
  const entries = pages.flatMap((page) =>
    codes.map(
      (code) => `  <url>
    <loc>${urlFor(code, page)}</loc>
    <lastmod>${lastmod}</lastmod>
${codes.map((alt) => `    <xhtml:link rel="alternate" hreflang="${alt}" href="${urlFor(alt, page)}"/>`).join('\n')}
  </url>`
    )
  );

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  );
};
