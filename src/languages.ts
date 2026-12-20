// Адреса мовної версії в URL. Код мови української — uk (для lang і hreflang), а адреса — /ua/
export const slugs = { uk: 'ua', en: 'en' } as const;

// Решта адреси після мови: /ua/... <-> /en/...
export const pathWithoutLang = (pathname: string) => pathname.replace(/^\/(ua|en)(?=\/|$)/, '') || '/';
