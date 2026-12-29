// Renders scripts/cv/cv.html to public/Mateusz_Smyda_CV.pdf (tagged PDF) using Edge or Chrome.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const browsers = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];
const bin = browsers.find(existsSync);
if (!bin) throw new Error('Edge or Chrome not found');
const src = pathToFileURL(resolve('scripts/cv/cv.html')).href;
const out = resolve('public/Mateusz_Smyda_CV.pdf');
const r = spawnSync(
  bin,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-pdf-header-footer',
    '--export-tagged-pdf',
    '--generate-pdf-document-outline',
    `--print-to-pdf=${out}`,
    src,
  ],
  { stdio: 'inherit' },
);
process.exit(r.status ?? 0);
