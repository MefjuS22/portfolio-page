import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const sharp = createRequire(import.meta.url)("sharp");
const root = process.cwd();
const media = path.join(root, "public", "assets", "media");

const sources = {
  "ev-stage":
    "C:/Users/Mateusz/.t3/userdata/attachments/6d428896-8412-4b87-b917-dbff2ad30205-c791559e-8216-4f61-a771-c4c7d0902f9e.jpg",
  "ev-curbside":
    "C:/Users/Mateusz/.t3/userdata/attachments/6d428896-8412-4b87-b917-dbff2ad30205-10df4d53-ef39-4998-9072-66207d5d69bc.jpg",
};

const widths = [480, 720, 1080, 1600, 2000];

fs.mkdirSync(media, { recursive: true });

for (const [base, src] of Object.entries(sources)) {
  if (!fs.existsSync(src)) throw new Error(`Missing ${src}`);
  const meta = await sharp(src).metadata();
  console.log(base, `${meta.width}x${meta.height}`);

  // Keep a faithful 1600 JPG fallback
  await sharp(src)
    .resize(1600, null, { withoutEnlargement: true })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(path.join(media, `${base}-1600.jpg`));

  for (const w of widths) {
    if (meta.width && w > meta.width + 40) continue;
    const h = Math.round((w * (meta.height || 9)) / (meta.width || 16));
    await sharp(src)
      .resize(w, h, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toFile(path.join(media, `${base}-${w}.webp`));
    console.log("  ", `${base}-${w}.webp`);
  }
}

console.log("done");
