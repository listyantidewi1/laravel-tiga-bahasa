// Pemeriksa otomatis: menjalankan hasil build di browser tanpa layar, menekan tombol
// seperti pemain, lalu menyimpan tangkapan layar di folder cek/ dan pesan error di cek/konsol.txt.
// Pakai: npm run cek
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';

mkdirSync('cek', { recursive: true });
const server = await preview({ preview: { port: 5199, strictPort: false }, logLevel: 'error' });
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
await page.mouse.click(640, 360);

async function tahan(tombol, ms) { await page.keyboard.down(tombol); await page.waitForTimeout(ms); await page.keyboard.up(tombol); }
const langkah = [
  ['01_awal', async () => {}],
  ['02_jalan_kaki', async () => { await tahan('w', 1500); }],
  ['03_masuk_mobil', async () => { await page.keyboard.press('e'); await page.waitForTimeout(800); }],
  ['04_ngebut', async () => { await tahan('w', 3000); }],
  ['05_belok', async () => { await page.keyboard.down('w'); await tahan('d', 1500); await page.keyboard.up('w'); }],
  ['06_rem', async () => { await tahan('s', 1500); }],
  ['07_lima_detik_kemudian', async () => { await page.waitForTimeout(5000); }],
  ['08_dua_puluh_detik_kemudian', async () => { await page.waitForTimeout(15000); }],
];
for (const [nama, aksi] of langkah) {
  await aksi();
  await page.screenshot({ path: `cek/${nama}.png` });
}
writeFileSync('cek/konsol.txt', log.join('\n') || '(tidak ada error atau peringatan)');
console.log(`Selesai. ${langkah.length} tangkapan layar di cek/, ${log.length} pesan error/peringatan di cek/konsol.txt`);
await browser.close();
await server.close();
process.exit(0);
