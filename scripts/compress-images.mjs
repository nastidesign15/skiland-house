// Стискає фото перед публікацією (запускається в GitHub Actions, див. .github/workflows/deploy.yml).
// Клієнт може завантажити через адмінку фото з телефона будь-якого розміру: тут воно зменшується до 2560 px
// по довшій стороні й перестискається в тому ж форматі, тож назва файлу і шляхи в контенті не змінюються.
// Змінює файли на місці, тому локально без прапорця --force не запускається: оригінали в репозиторії лишаються як є.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const dir = process.argv.find((arg, i) => i > 1 && !arg.startsWith('--')) ?? 'public/images';
const MAX_SIDE = 2560; // з запасом для широких екранів
const MIN_BYTES = 500 * 1024; // уже стиснені фото сайту легші, їх не чіпаємо, щоб не погіршувати якість повторним стисненням
const encode = {
  '.jpg': (img) => img.jpeg({ quality: 80, mozjpeg: true }),
  '.jpeg': (img) => img.jpeg({ quality: 80, mozjpeg: true }),
  '.webp': (img) => img.webp({ quality: 78 }),
  '.png': (img) => img.png({ compressionLevel: 9, palette: true, quality: 85 }),
};

if (!process.env.CI && !process.argv.includes('--force')) {
  console.log('Пропущено: стиснення працює лише під час публікації (CI). Для ручного запуску додайте --force.');
  process.exit(0);
}

const files = fs.readdirSync(dir, { recursive: true }).map(String).filter((file) => encode[path.extname(file).toLowerCase()]);
let saved = 0;

for (const file of files) {
  const full = path.join(dir, file);
  const input = fs.readFileSync(full);
  const { width = 0, height = 0 } = await sharp(input).metadata();
  const tooBig = Math.max(width, height) > MAX_SIDE;
  if (!tooBig && input.length < MIN_BYTES) continue;

  // rotate() повертає фото з телефона за EXIF, бо після перестискання ця позначка зникає
  let image = sharp(input).rotate();
  if (tooBig) image = image.resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true });
  const output = await encode[path.extname(file).toLowerCase()](image).toBuffer();

  if (output.length < input.length || tooBig) {
    fs.writeFileSync(full, output);
    saved += input.length - output.length;
    console.log(`${file}: ${Math.round(input.length / 1024)} → ${Math.round(output.length / 1024)} КБ`);
  }
}

console.log(`Готово: заощаджено ${Math.round(saved / 1024)} КБ`);
