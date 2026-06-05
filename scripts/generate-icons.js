const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const src = path.join(__dirname, '..', 'icon.svg');
const outDir = path.join(__dirname, '..');

async function gen() {
  if (!fs.existsSync(src)) {
    console.error('icon.svg not found at', src);
    process.exit(1);
  }

  const svg = fs.readFileSync(src);

  await sharp(svg).resize(192, 192).png().toFile(path.join(outDir, 'icon-192.png'));
  await sharp(svg).resize(512, 512).png().toFile(path.join(outDir, 'icon-512.png'));
  // maskable same as 512
  await sharp(svg).resize(512, 512).png().toFile(path.join(outDir, 'icon-maskable.png'));

  console.log('Generated icon-192.png, icon-512.png, icon-maskable.png');
}

gen().catch((err) => { console.error(err); process.exit(1); });
