import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const root = process.cwd();
const brand = path.join(root, "public", "assets", "brand");
const srcJpg = path.join(root, "scripts", "favicon-src", "ms-flat.jpg");
const sharp = createRequire(import.meta.url)("sharp");

if (!fs.existsSync(srcJpg)) {
  console.error("Missing", srcJpg);
  process.exit(1);
}

// Approved option A: bold flat MS on black. Build all sizes from that raster.
const base = sharp(srcJpg).ensureAlpha();

const sizes = [
  { name: "favicon-16.png", size: 16 },
  { name: "favicon-32.png", size: 32 },
  { name: "favicon-512.png", size: 512 },
  { name: "apple-touch-icon.png", size: 180 },
];

for (const { name, size } of sizes) {
  await base
    .clone()
    .resize(size, size, { fit: "cover", position: "centre" })
    .png({ compressionLevel: 9 })
    .toFile(path.join(brand, name));
  console.log("wrote", name);
}

const icoPng = await base
  .clone()
  .resize(32, 32, { fit: "cover", position: "centre" })
  .png()
  .toBuffer();

fs.writeFileSync(path.join(root, "public", "favicon.ico"), icoPng);
fs.writeFileSync(path.join(brand, "favicon.ico"), icoPng);
console.log("wrote favicon.ico");

// SVG favicon embeds a 64px raster of the approved MS mark so tab icons match PNGs.
const png64 = await base
  .clone()
  .resize(64, 64, { fit: "cover", position: "centre" })
  .png()
  .toBuffer();
const b64 = png64.toString("base64");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 32 32" role="img" aria-label="MS">
  <image width="32" height="32" href="data:image/png;base64,${b64}" xlink:href="data:image/png;base64,${b64}"/>
</svg>
`;
fs.writeFileSync(path.join(brand, "favicon.svg"), svg);
console.log("wrote favicon.svg (embedded MS mark)");

// cleanup reference if present
const ref = path.join(brand, "favicon-a-reference.png");
if (fs.existsSync(ref)) fs.unlinkSync(ref);
