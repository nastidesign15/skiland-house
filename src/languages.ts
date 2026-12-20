// Адреса мовної версії в URL. Код мови української — uk (для lang і hreflang), а адреса — /ua/
export const slugs = { uk: 'ua', en: 'en' } as const;

// Підпапка сайту з astro.config (base), без скісної риски в кінці: '/skiland-house' або ''
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');

// Шлях від кореня сайту з урахуванням підпапки: /images/x.webp -> /skiland-house/images/x.webp
export const withBase = (path: string) => (path.startsWith('/') && !path.startsWith('//') ? base + path : path);

// Решта адреси після мови: /ua/... <-> /en/... (підпапку сайту відкидаємо)
export const pathWithoutLang = (pathname: string) =>
  pathname.slice(base && pathname.startsWith(base) ? base.length : 0).replace(/^\/(ua|en)(?=\/|$)/, '') || '/';
