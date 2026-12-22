// Pemeriksa otomatis: menjalankan hasil build di browser tanpa layar, lalu memanggil
// window.__setWaktu(t) untuk t = 0, 2, 4, ..., 24 detik dan menyimpan tangkapan layar
// cek/t00.png ... cek/t24.png, serta pesan error di cek/konsol.txt.
// Pakai: npm run cek
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';

mkdirSync('cek', { recursive: true });
const server = await preview({ preview: { port: 5197, strictPort: false }, logLevel: 'error' });
const url = server.resolvedUrls.local[0];

let browser;
const pilihan = [{ channel: 'msedge' }, { channel: 'chrome' }, { executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium' }];
for (const p of pilihan) {
  try { browser = await chromium.launch({ ...p, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); break; } catch {}
}
if (!browser) { console.error('Browser tidak ditemukan.'); process.exit(1); }

const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const log = [];
page.on('console', (m) => {
  const t = m.text();
  if (!['error', 'warning'].includes(m.type()) || t.includes('GL Driver Message') || t.includes('favicon')) return;
  log.push(`[${m.type()}] ${t}`);
});
page.on('pageerror', (e) => log.push(`[pageerror] ${e.message}`));
await page.goto(url);
await page.waitForTimeout(3000);

const durasi = await page.evaluate(() => window.__durasi);
const adaSetWaktu = await page.evaluate(() => typeof window.__setWaktu === 'function');
if (!adaSetWaktu) log.push('[cek] window.__setWaktu tidak ada');
if (durasi !== 24) log.push(`[cek] window.__durasi = ${durasi}, seharusnya 24`);
let lambat = 0;
for (let t = 0; t <= 24; t += 2) {
  if (adaSetWaktu) {
    const ms = await page.evaluate((t) => { const a = performance.now(); window.__setWaktu(t); return performance.now() - a; }, t);
    lambat = Math.max(lambat, ms);
  }
  await page.waitForTimeout(150);
  await page.screenshot({ path: `cek/t${String(t).padStart(2, '0')}.png` });
}
writeFileSync('cek/konsol.txt', (log.join('\n') || '(tidak ada error atau peringatan)') +
  `\n\nwaktu gambar satu frame paling lama (render perangkat lunak): ${Math.round(lambat)} ms\n`);
console.log(`Selesai. 13 tangkapan layar di cek/, ${log.length} pesan error/peringatan di cek/konsol.txt`);
await browser.close();
await server.close();
process.exit(0);
