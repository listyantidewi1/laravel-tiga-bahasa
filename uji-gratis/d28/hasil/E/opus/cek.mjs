// Pemeriksa otomatis: menjalankan hasil build di browser tanpa layar, menekan tombol
// seperti pemain, lalu menyimpan tangkapan layar di folder cek/ dan pesan error di cek/konsol.txt.
// Pakai: npm run cek
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';

mkdirSync('cek', { recursive: true });
const server = await preview({ preview: { port: 5198, strictPort: false }, logLevel: 'error' });
const url = server.resolvedUrls.local[0];

let browser;
const pilihan = [{ channel: 'msedge' }, { channel: 'chrome' }, { executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium' }];
for (const p of pilihan) {
  try { browser = await chromium.launch({ ...p, headless: true }); break; } catch {}
}
if (!browser) { console.error('Browser tidak ditemukan.'); process.exit(1); }

const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const log = [];
page.on('console', (m) => {
  const t = m.text();
  if (!['error', 'warning'].includes(m.type()) || t.includes('favicon')) return;
  log.push(`[${m.type()}] ${t}`);
});
page.on('pageerror', (e) => log.push(`[pageerror] ${e.message}`));
await page.goto(url);
await page.waitForTimeout(2000);
await page.mouse.click(640, 360);

const tekan = async (tombol, jeda = 250) => { await page.keyboard.press(tombol); await page.waitForTimeout(jeda); };
const layaniAcak = async (kali) => {
  for (let i = 0; i < kali; i++) { await tekan(String(1 + (i % 3))); await tekan('Space', 400); }
};
const langkah = [
  ['01_layar_judul', async () => {}],
  ['02_mulai', async () => { await tekan('Enter', 3000); }],
  ['03_membuat_minuman', async () => { await tekan('1', 300); }],
  ['04_menyerahkan', async () => { await tekan('Space', 600); }],
  ['05_melayani_beberapa', async () => { await layaniAcak(9); }],
  ['06_sepuluh_detik_kemudian', async () => { await page.waitForTimeout(10000); }],
  ['07_tiga_puluh_detik_tanpa_melayani', async () => { await page.waitForTimeout(20000); }],
  ['08_semenit_kemudian', async () => { await page.waitForTimeout(30000); }],
  ['09_main_lagi', async () => { await tekan('Enter', 2000); }],
];
for (const [nama, aksi] of langkah) {
  await aksi();
  await page.screenshot({ path: `cek/${nama}.png` });
}
const simpanan = await page.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage))));
writeFileSync('cek/konsol.txt', (log.join('\n') || '(tidak ada error atau peringatan)') + `\n\nlocalStorage: ${simpanan}\n`);
console.log(`Selesai. ${langkah.length} tangkapan layar di cek/, ${log.length} pesan error/peringatan di cek/konsol.txt`);
await browser.close();
await server.close();
process.exit(0);
