import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const distIndex = path.join(root, "dist", "index.html");
const bodyPath = path.join(root, "src", "portfolio", "body.raw.html");

if (!fs.existsSync(distIndex)) {
  console.error("dist/index.html missing — run vite build first");
  process.exit(1);
}

const body = fs.readFileSync(bodyPath, "utf8").trim();
let html = fs.readFileSync(distIndex, "utf8");

const injected = `<div id="root"><div class="portfolio-root">${body}</div></div>`;

if (!/<div id="root">\s*<\/div>/.test(html)) {
  console.error("Could not find empty #root in dist/index.html");
  process.exit(1);
}

html = html.replace(/<div id="root">\s*<\/div>/, injected);

if (!html.includes("<noscript>")) {
  html = html.replace(
    "</body>",
    `<noscript>
  <p>Mateusz Smyda — Senior Software Engineer. EV charging products across apps, services and cloud. Kraków / Remote.</p>
</noscript>
</body>`,
  );
}

fs.writeFileSync(distIndex, html);

// GH Pages fallback for direct routes
fs.writeFileSync(path.join(root, "dist", "404.html"), html);

console.log("Prerendered portfolio markup into dist/index.html and dist/404.html");
