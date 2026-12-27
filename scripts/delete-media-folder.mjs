// Видаляє папку з public/images. Запускається кнопкою «Видалити папку» в Pages CMS (.github/workflows/delete-media-folder.yml).
// Не чіпає службові папки й папки, фото з яких використовуються на сайті
import fs from 'node:fs';
import path from 'node:path';

const root = path.join('public', 'images');
const protectedFolders = ['icons'];

const stop = (message) => {
  console.log(`::error::${message}`);
  process.exit(1);
};

const filesIn = (dir) =>
  fs.readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((item) => !item.isDirectory())
    .map((item) => path.join(item.parentPath, item.name));

// Літери на зразок «й» та «ї» можуть бути записані по-різному, тому порівнюємо в єдиній формі
const same = (text) => text.normalize('NFC');

const { folder = '', with_files: withFiles = false } = JSON.parse(process.env.PAYLOAD || '{}').inputs ?? {};
const parts = String(folder).split('/').map((part) => part.trim()).filter(Boolean);

if (!parts.length) stop('Вкажіть назву папки.');
if (parts.some((part) => part === '.' || part === '..' || part.includes('\\'))) stop('Неправильна назва папки.');

let dir = root;
for (const part of parts) {
  const match = fs.readdirSync(dir, { withFileTypes: true }).find((item) => item.isDirectory() && same(item.name) === same(part));
  if (!match) stop(`Папку «${parts.join('/')}» не знайдено в «Зображеннях». Перевірте назву, зокрема великі й малі літери.`);
  dir = path.join(dir, match.name);
}

if (protectedFolders.includes(parts[0])) stop(`Папка «${parts[0]}» потрібна для роботи сайту, її не можна видалити.`);

const url = `/${path.relative('public', dir).split(path.sep).join('/')}/`;
const usedIn = filesIn('src').filter((file) => {
  const text = same(fs.readFileSync(file, 'utf8'));
  return text.includes(same(url)) || text.includes(encodeURI(same(url)));
});
if (usedIn.length) stop(`Фото з цієї папки використовуються на сайті (${usedIn.map((file) => path.basename(file)).join(', ')}). Спочатку замініть їх.`);

const files = filesIn(dir).filter((file) => path.basename(file) !== '.gitkeep');
if (files.length && withFiles !== true) stop(`У папці є файли (${files.length}). Щоб видалити її разом із ними, поставте позначку у вікні.`);

fs.rmSync(dir, { recursive: true });
console.log(`Видалено папку «${parts.join('/')}», файлів: ${files.length}`);
