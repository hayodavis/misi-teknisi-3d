import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const rootDir = process.cwd();
const iconsDir = path.join(rootDir, 'public', 'icons');
const releaseDir = path.join(rootDir, 'release');
const rawCoverPath = path.join(rootDir, 'scripts', 'raw-cover-3d.jpg');

fs.mkdirSync(iconsDir, { recursive: true });
fs.mkdirSync(releaseDir, { recursive: true });

const iconSvg = fs.readFileSync(path.join(rootDir, 'public', 'favicon.svg'));

async function buildPwaIcons() {
  await sharp(iconSvg).resize(192, 192).png().toFile(path.join(iconsDir, 'icon-192.png'));
  await sharp(iconSvg).resize(512, 512).png().toFile(path.join(iconsDir, 'icon-512.png'));
  console.log('OK | PWA icons generated: public/icons/icon-192.png & icon-512.png');
}

/**
 * Clean vector typography & ISO 7010 overlay composited over the photorealistic 3D studio render.
 * - Exact 840x472 px (16:9)
 * - Left 48% features subtle dark gradient scrim + razor-sharp typography legible on tiny phone screens
 * - Right 52% reveals the photorealistic 3D SMK technician, server rack, APAR, and telecom tower cleanly!
 * - Zero school logos, zero creator names, zero class labels, zero AI text artifacts.
 */
const coverOverlaySvg = `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="472" viewBox="0 0 840 472">
  <defs>
    <linearGradient id="leftScrim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#070E1C" stop-opacity="0.94"/>
      <stop offset="44%" stop-color="#0B162C" stop-opacity="0.88"/>
      <stop offset="56%" stop-color="#0B162C" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#0B162C" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="amberBar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#F59E0B"/>
      <stop offset="100%" stop-color="#FACC15"/>
    </linearGradient>
  </defs>

  <!-- Subtle dark vignette scrim on left half for ultra-legible typography -->
  <rect width="840" height="472" fill="url(#leftScrim)"/>

  <!-- Top & bottom crisp industrial accent trim -->
  <rect x="0" y="0" width="840" height="8" fill="url(#amberBar)"/>
  <rect x="0" y="465" width="840" height="7" fill="#0EA5E9"/>

  <!-- Target Audience & Media Badges -->
  <rect x="34" y="34" width="228" height="34" rx="17" fill="#F59E0B"/>
  <text x="148" y="56" text-anchor="middle" fill="#0F172A" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="800">
    JENJANG SMK · FASE E TJKT
  </text>

  <rect x="272" y="34" width="128" height="34" rx="17" fill="#0EA5E9" fill-opacity="0.24" stroke="#38BDF8" stroke-width="1.8"/>
  <text x="336" y="56" text-anchor="middle" fill="#E0F2FE" font-family="Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="800">
    GIM AKSI 3D
  </text>

  <!-- Main High-Contrast Headline -->
  <text x="34" y="130" fill="#FFFFFF" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="800">
    K3, BUDAYA 5R
  </text>
  <text x="34" y="176" fill="#FACC15" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="800">
    &amp; PERALATAN TJKT
  </text>

  <rect x="34" y="194" width="366" height="4" rx="2" fill="#38BDF8"/>

  <text x="34" y="230" fill="#F1F5F9" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700">
    Misi Teknisi 3D · D-Pad &amp; WASD
  </text>
  <text x="34" y="260" fill="#CBD5E1" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="600">
    5 Misi Nyata · APAR CO2 · Menara 12m · NOC
  </text>

  <!-- Topic Chips -->
  <g font-family="Segoe UI, Arial, sans-serif" font-size="12.5" font-weight="700">
    <rect x="34" y="284" width="118" height="32" rx="8" fill="#0F172A" fill-opacity="0.88" stroke="#F59E0B" stroke-width="1.4"/>
    <text x="93" y="305" text-anchor="middle" fill="#FDE68A">Audit K3 &amp; APD</text>

    <rect x="160" y="284" width="118" height="32" rx="8" fill="#0F172A" fill-opacity="0.88" stroke="#10B981" stroke-width="1.4"/>
    <text x="219" y="305" text-anchor="middle" fill="#A7F3D0">Budaya 5R</text>

    <rect x="286" y="284" width="114" height="32" rx="8" fill="#0F172A" fill-opacity="0.88" stroke="#818CF8" stroke-width="1.4"/>
    <text x="343" y="305" text-anchor="middle" fill="#C7D2FE">Laporan Kerja</text>

    <rect x="34" y="326" width="366" height="34" rx="8" fill="#0C4A6E" fill-opacity="0.92" stroke="#38BDF8" stroke-width="1.5"/>
    <text x="217" y="348" text-anchor="middle" fill="#E0F2FE">
      OS · Router · Switch · Virtualisasi · Server
    </text>
  </g>

  <!-- Crisp Vector ISO 7010 Mini Strip -->
  <g transform="translate(34, 380)">
    <path d="M20 2L38 34H2L20 2Z" fill="#FACC15" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M21 11L15 23H20L18 31L27 20H21L21 11Z" fill="#0F172A"/>

    <g transform="translate(48, 1)">
      <circle cx="17" cy="17" r="16" fill="#0284C7" stroke="#FFFFFF" stroke-width="1.8"/>
      <path d="M9 17C9 12 12.5 8 17 8C21.5 8 25 12 25 17H9Z" fill="#FFFFFF"/>
      <rect x="7" y="17" width="20" height="2.6" rx="1.2" fill="#FFFFFF"/>
      <path d="M12 23H22" stroke="#FACC15" stroke-width="2.6" stroke-linecap="round"/>
    </g>

    <g transform="translate(94, 1)">
      <circle cx="17" cy="17" r="15.5" fill="#FFFFFF" stroke="#DC2626" stroke-width="4"/>
      <rect x="9" y="17" width="14" height="4.5" fill="#0F172A"/>
      <line x1="7" y1="7" x2="27" y2="27" stroke="#DC2626" stroke-width="4" stroke-linecap="round"/>
    </g>

    <g transform="translate(140, 1)">
      <rect x="1" y="1" width="32" height="32" rx="5" fill="#15803D" stroke="#FFFFFF" stroke-width="1.8"/>
      <rect x="6" y="6" width="9" height="21" rx="1" fill="#FFFFFF"/>
      <circle cx="21" cy="12" r="2.6" fill="#FFFFFF"/>
      <path d="M17 19L21 16L26 19M20 16L19 24L25 27" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    </g>

    <text x="184" y="23" fill="#E2E8F0" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700">
      Standar K3 ISO 7010 &amp; LOTO
    </text>
  </g>

  <!-- Subtle AI illustration credit watermark bottom-left (Ruang Murid compliance) -->
  <text x="34" y="452" fill="#94A3B8" font-family="Segoe UI, Arial, sans-serif" font-size="10.5" font-weight="600">
    Ilustrasi latar 3D dihasilkan oleh AI
  </text>
</svg>`;

async function buildPhotorealisticCoverAndHero() {
  if (!fs.existsSync(rawCoverPath)) {
    throw new Error(`Missing raw 3D cover render at ${rawCoverPath}`);
  }

  // 1. Pixel-exact 840x472 px CMS Thumbnail (~95-115 KB JPG)
  const outCoverPath = path.join(releaseDir, 'sampul-840x472.jpg');
  await sharp(rawCoverPath)
    .resize(840, 472, { fit: 'cover', position: 'center' })
    .composite([{ input: Buffer.from(coverOverlaySvg), top: 0, left: 0 }])
    .jpeg({ quality: 86, chromaSubsampling: '4:4:4', mozjpeg: true })
    .toFile(outCoverPath);

  const meta = await sharp(outCoverPath).metadata();
  const stat = fs.statSync(outCoverPath);
  const sizeKb = Math.round(stat.size / 1024);

  if (meta.width !== 840 || meta.height !== 472) {
    throw new Error(`Dimensi sampul tidak tepat 840x472: aktual ${meta.width}x${meta.height}`);
  }
  console.log(`OK | Photorealistic Thumbnail: ${outCoverPath} | ${meta.width}x${meta.height} px | ${sizeKb} KB`);

  // 2. Matching HomePage Hero Visual (right-focused crop showing technician + NOC + APAR + tower cleanly!)
  const rawMeta = await sharp(rawCoverPath).metadata();
  const rw = rawMeta.width ?? 1408;
  const rh = rawMeta.height ?? 768;
  const cropLeft = Math.round(rw * 0.44);
  const cropWidth = rw - cropLeft;
  const heroOutPath = path.join(rootDir, 'public', 'hero-studio-3d.jpg');

  await sharp(rawCoverPath)
    .extract({ left: cropLeft, top: 0, width: cropWidth, height: rh })
    .resize(720, 520, { fit: 'cover', position: 'north' })
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(heroOutPath);

  const heroKb = Math.round(fs.statSync(heroOutPath).size / 1024);
  console.log(`OK | HomePage Hero 3D Visual: ${heroOutPath} | 720x480 px | ${heroKb} KB`);
}

await buildPwaIcons();
await buildPhotorealisticCoverAndHero();
