// Збирає контент сторінки мовою lang: тексти з src/content/uk|en, а фото й контакти — зі спільних файлів src/content/shared.
// Спільні дані редагуються один раз в адмінці (розділи «Фото», «Загальне» та «Інтеграції») і потрапляють в обидві мовні версії
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import general from './content/shared/general.json';
import integrations from './content/shared/integrations.json';
import photos from './content/shared/photos.json';
import type Block1 from './content/uk/block1.json';
import type Block2 from './content/uk/block2.json';
import type Block3 from './content/uk/block3.json';
import type Block4 from './content/uk/block4.json';
import type Block5 from './content/uk/block5.json';
import type Block6 from './content/uk/block6.json';
import type Block7 from './content/uk/block7.json';
import type Block8 from './content/uk/block8.json';
import type Block9 from './content/uk/block9.json';
import type Block10 from './content/uk/block10.json';
import type Block11 from './content/uk/block11.json';
import type Block12 from './content/uk/block12.json';
import type Block13 from './content/uk/block13.json';
import type Block14 from './content/uk/block14.json';
import type Seo from './content/uk/seo.json';
import type Privacy from './content/uk/privacy.json';
import type Thanks from './content/uk/thanks.json';

export type Lang = 'uk' | 'en';

const files = import.meta.glob('./content/{uk,en}/*.json', { eager: true, import: 'default' });
const file = <T>(lang: Lang, name: string) => files[`./content/${lang}/${name}.json`] as T;

type SharedPhoto = { src: string; alt: { uk: string; en: string } };

// Файл з public за шляхом із контенту: /images/x.webp -> <проєкт>/public/images/x.webp
const publicFile = (src: string) => path.join(process.cwd(), 'public', src);

// Велика версія для перегляду: x-full.webp, якщо такий файл є, інакше саме фото
const fullOf = (src: string) => {
  const full = src.replace(/\.webp$/, '-full.webp');
  return full !== src && fs.existsSync(publicFile(full)) ? full : src;
};

// Pages CMS під час збереження видаляє порожні поля й списки. Повертаємо їх, щоб сайт працював як раніше:
// картинка без опису отримує alt="" (декоративна), а розділ політики — порожні списки
const withAlts = <T>(value: T): T => {
  if (Array.isArray(value)) return value.map(withAlts) as T;
  if (!value || typeof value !== 'object') return value;
  const entries = Object.entries(value).map(([key, item]) => [key, withAlts(item)]);
  const result = Object.fromEntries(entries);
  if ('src' in result && !('alt' in result)) result.alt = '';
  return result as T;
};

const withEmptyLists = (privacy: typeof Privacy): typeof Privacy => ({
  ...privacy,
  sections: (privacy.sections ?? []).map((section) => ({
    ...section,
    paragraphs: section.paragraphs ?? [],
    list: section.list ?? [],
    note: section.note ?? [],
    links: section.links ?? [],
  })),
});

// В адмінку можна вставити весь код модуля або лише посилання: беремо адресу iframe.
// Скрипт із коду не потрібен — висоту й переходи обробляє src/bookingModule.ts
const moduleSrc = (code: string) => {
  const src = code.match(/<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i)?.[1] ?? code.trim();
  if (!/^https:\/\/[^\s<>"']+$/.test(src)) {
    throw new Error('Інтеграції: у коді модуля бронювання немає iframe з адресою https://');
  }
  return src.replaceAll('&amp;', '&');
};

export async function getContent(lang: Lang) {
  return withAlts(await buildContent(lang));
}

async function buildContent(lang: Lang) {
  const photo = (item: SharedPhoto) => ({ src: item.src, alt: item.alt[lang] });
  const withFull = (item: SharedPhoto) => ({ ...photo(item), full: fullOf(item.src) });
  // Розміри беремо з самого файлу: клієнт може завантажити фото будь-якого розміру
  const withSize = async (item: SharedPhoto) => {
    const { width = 0, height = 0 } = await sharp(publicFile(item.src)).metadata();
    return { ...photo(item), width, height };
  };

  const tel = `tel:${general.phone.number}`;
  const phoneLink = { label: general.phone.display, href: tel };
  const socials = general.socials;
  // Посилання кнопки з адмінки; якщо поле порожнє — дзвінок на телефон готелю
  const orCall = (button: { label: string; href?: string }) => ({ ...button, href: button.href?.trim() || tel });

  const block1 = file<typeof Block1>(lang, 'block1');
  const block2 = file<typeof Block2>(lang, 'block2');
  const block3 = file<typeof Block3>(lang, 'block3');
  const block4 = file<typeof Block4>(lang, 'block4');
  const block5 = file<typeof Block5>(lang, 'block5');
  const block6 = file<typeof Block6>(lang, 'block6');
  const block7 = file<typeof Block7>(lang, 'block7');
  const block8 = file<typeof Block8>(lang, 'block8');
  const block10 = file<typeof Block10>(lang, 'block10');
  const block13 = file<typeof Block13>(lang, 'block13');
  const block14 = file<typeof Block14>(lang, 'block14');
  const roomPhotos = Object.values(photos.rooms);

  return {
    seo: file<typeof Seo>(lang, 'seo'),
    privacy: withEmptyLists(file<typeof Privacy>(lang, 'privacy')),
    offer: withEmptyLists(file<typeof Privacy>(lang, 'offer')),
    thanks: file<typeof Thanks>(lang, 'thanks'),
    block1: {
      ...block1,
      header: {
        ...block1.header,
        phone: { ...block1.header.phone, label: general.phone.number, href: tel },
        socials,
      },
      hero: {
        ...block1.hero,
        background: photo(photos.hero),
        // Одне посилання для першого екрана і вікна «Забронювати»
        booking: { ...block1.hero.booking, src: moduleSrc(integrations.bookingModule[lang]) },
      },
    },
    block2: { ...block2, gallery: await Promise.all(photos.about.map(withSize)) },
    block3: { ...block3, button: orCall(block3.button) },
    block4: {
      ...block4,
      rooms: block4.rooms.map((room, i) => ({ ...room, photos: (roomPhotos[i] ?? []).map(photo) })),
    },
    block5: { ...block5, button: orCall(block5.button) },
    block6: { ...block6, photos: photos.restaurant.map(withFull) },
    block7: {
      ...block7,
      mobilePhoto: photo(photos.groups.mobile),
      photos: photos.groups.photos.map(photo),
      buttons: {
        ...block7.buttons,
        presentation: { ...block7.buttons.presentation, href: general.presentation },
      },
    },
    block8: {
      ...block8,
      photos: photos.atmosphere.map(withFull),
      button: orCall(block8.button),
    },
    block9: file<typeof Block9>(lang, 'block9'),
    block10: { ...block10, button: { ...block10.button, href: tel } },
    block11: file<typeof Block11>(lang, 'block11'),
    block12: file<typeof Block12>(lang, 'block12'),
    block13: {
      ...block13,
      background: photo(photos.contacts),
      phone: { ...block13.phone, ...phoneLink },
      socials: { ...block13.socials, items: socials },
    },
    block14: {
      ...block14,
      contacts: {
        ...block14.contacts,
        links: [phoneLink, { label: general.email, href: `mailto:${general.email}` }],
        socials,
      },
    },
  };
}

export type Content = Awaited<ReturnType<typeof buildContent>>;
