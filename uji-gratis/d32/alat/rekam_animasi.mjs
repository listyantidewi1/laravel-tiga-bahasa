// Merekam film uji D32 frame demi frame lewat window.__setWaktu (waktu virtual), termasuk teks HTML di atas kanvas.
// Pakai: node rekam_animasi.mjs <folder dist hasil build> <folder keluaran JPEG> [fps=30]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
const [dist, keluar, fpsArg] = process.argv.slice(2); const fps = Number(fpsArg || 30);
mkdirSync(keluar, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };
const srv = createServer((q, r) => { let p = join(dist, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html';
  if (!existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); r.end(readFileSync(p)); });
await new Promise((ok) => srv.listen(0, ok));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const log = []; page.on('pageerror', (e) => log.push('pageerror ' + e.message)); page.on('console', (m) => { if (m.type() === 'error') log.push('error ' + m.text()); });
await page.goto(`http://localhost:${srv.address().port}/`); await page.waitForTimeout(3000);
const dur = await page.evaluate(() => window.__durasi); const n = Math.round(dur * fps); let maks = 0; const t0 = Date.now();
for (let i = 0; i <= n; i++) {
  const ms = await page.evaluate((t) => { const a = performance.now(); window.__setWaktu(t); return performance.now() - a; }, i / fps);
  maks = Math.max(maks, ms);
  await page.screenshot({ path: join(keluar, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 88 });
  if (i % 60 === 0) console.log(`frame ${i}/${n} (${Math.round((Date.now() - t0) / 1000)} dtk)`);
}
writeFileSync(join(keluar, 'info.json'), JSON.stringify({ durasi: dur, fps, frame: n + 1, gambarMaksMs: Math.round(maks), log }, null, 1));
await browser.close(); srv.close(); console.log('selesai', n + 1, 'frame, error', log.length);
