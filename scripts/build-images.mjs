// Builds optimized portrait assets (when pic1.jpeg + pic.png exist) and the Open Graph share image.
// pic1.jpeg = high-resolution source, pic.png = background-removed cutout (same framing).
// When portrait sources are not present, generates the monogram-themed og-image.jpg cleanly.
import sharp from 'sharp';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';

function escapeXml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function readPortfolioBrand() {
  const src = readFileSync('src/data/portfolio.ts', 'utf8');
  const displayName = src.match(/displayName:\s*['"]([^'"]+)['"]/)?.[1] ?? 'PC Nidhal';
  const seriesTag = src.match(/seriesTag:\s*['"]([^'"]+)['"]/)?.[1] ?? 'THE SERIES';
  const role = src.match(/role:\s*['"]([^'"]+)['"]/)?.[1] ?? 'Python Full Stack Developer';
  const brandInitial = src.match(/brandInitial:\s*['"]([^'"]+)['"]/)?.[1] ?? 'PC';
  return {
    title: escapeXml((process.env.OG_TITLE ?? displayName).toUpperCase()),
    subtitle: escapeXml((process.env.OG_SUBTITLE ?? seriesTag).toUpperCase()),
    tagline: escapeXml((process.env.OG_TAGLINE ?? role).toUpperCase()),
    initial: escapeXml(brandInitial.toUpperCase()),
  };
}

const brand = readPortfolioBrand();
const OUT = 'public/assets';
mkdirSync(OUT, { recursive: true });

let portraitLayer = null;

if (existsSync('pic1.jpeg') && existsSync('pic.png')) {
  const hi = sharp('pic1.jpeg');
  const { width, height } = await hi.metadata();

  const alpha = await sharp('pic.png')
    .ensureAlpha()
    .extractChannel('alpha')
    .resize(width, height, { kernel: 'lanczos3' })
    .blur(0.8)
    .raw()
    .toBuffer();

  const rgb = await sharp('pic1.jpeg').removeAlpha().raw().toBuffer();
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    rgba[i * 4] = rgb[i * 3];
    rgba[i * 4 + 1] = rgb[i * 3 + 1];
    rgba[i * 4 + 2] = rgb[i * 3 + 2];
    rgba[i * 4 + 3] = alpha[i];
  }
  const cutout = await sharp(rgba, { raw: { width, height, channels: 4 } }).png().toBuffer();

  for (const w of [1100, 720, 420]) {
    await sharp(cutout).resize({ width: w }).webp({ quality: 86, alphaQuality: 90 }).toFile(`${OUT}/portrait-${w}.webp`);
  }

  portraitLayer = { input: await sharp(cutout).resize({ height: 600 }).png().toBuffer(), gravity: 'southeast' };
} else if (existsSync('public/assets/avatar/avatar-transparent.png')) {
  const avatarBuf = await sharp('public/assets/avatar/avatar-transparent.png').resize({ height: 600 }).png().toBuffer();
  portraitLayer = { input: avatarBuf, gravity: 'southeast' };
}

const layers = [
  {
    input: Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="g" cx="78%" cy="45%" r="48%">
          <stop offset="0" stop-color="#e5132b" stop-opacity="0.45"/>
          <stop offset="0.6" stop-color="#7a0f24" stop-opacity="0.16"/>
          <stop offset="1" stop-color="#e5132b" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="g2" cx="15%" cy="85%" r="45%">
          <stop offset="0" stop-color="#3d1a6e" stop-opacity="0.22"/>
          <stop offset="1" stop-color="#07070a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#g)"/>
      <rect width="1200" height="630" fill="url(#g2)"/>
      <circle cx="940" cy="315" r="210" fill="none" stroke="#ff3d5a" stroke-opacity="0.22" stroke-width="2"/>
      <circle cx="940" cy="315" r="165" fill="none" stroke="#ff3d5a" stroke-opacity="0.12" stroke-width="1"/>
    </svg>`),
  },
];

if (portraitLayer) {
  layers.push({
    input: Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <text x="940" y="395" text-anchor="middle" font-family="Impact, 'Arial Narrow', sans-serif" font-size="280" fill="#f4f1ec" fill-opacity="0.06">${brand.initial}</text>
    </svg>`),
  });
  layers.push(portraitLayer);
} else {
  layers.push({
    input: Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <text x="940" y="395" text-anchor="middle" font-family="Impact, 'Arial Narrow', sans-serif" font-size="280" fill="#f4f1ec" fill-opacity="0.09">${brand.initial}</text>
    </svg>`),
  });
}

layers.push({
  input: Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <text x="72" y="290" font-family="Impact, 'Arial Narrow', sans-serif" font-size="122" fill="#f4f1ec" letter-spacing="4">${brand.title}</text>
    <text x="76" y="346" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="26" fill="#ff3d5a" letter-spacing="16">${brand.subtitle}</text>
    <text x="76" y="416" font-family="Helvetica, Arial, sans-serif" font-weight="600" font-size="20" fill="#a7a6ad" letter-spacing="4">${brand.tagline}</text>
  </svg>`),
});

await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#07070a' } })
  .composite(layers)
  .jpeg({ quality: 88 })
  .toFile(`${OUT}/og-image.jpg`);

console.log(portraitLayer ? 'images built (with portraits)' : 'og-image built (monogram mode)');
