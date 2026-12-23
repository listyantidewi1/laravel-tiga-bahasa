// Alat bantu pengembangan: tangkapan layar di waktu-waktu tertentu. Pakai: node cek-extra.mjs 5.5 9.2 ...
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { mkdirSync } from 'node:fs';
mkdirSync('cek/extra', { recursive: true });
const server = await preview({ preview: { port: 5198, strictPort: false }, logLevel: 'error' });
const url = server.resolvedUrls.local[0];
let browser;
for (const p of [{ channel: 'msedge' }, { channel: 'chrome' }]) {
  try { browser = await chromium.launch({ ...p, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); break; } catch {}
}
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('GL Driver')) console.log('[' + m.type() + ']', m.text()); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
const a = performance.now();
await page.goto(url);
await page.waitForFunction(() => typeof window.__setWaktu === 'function', null, { timeout: 30000 });
console.log('siap dalam', Math.round(performance.now() - a), 'ms');
const args = process.argv.slice(2);
if (args[0] && args[0].startsWith('kam=')) {
  const [x, y, z, tx, ty, tz, fov] = args.shift().slice(4).split(',').map(Number);
  await page.evaluate((k) => { window.__kamDebug = k; }, { pos: [x, y, z], tgt: [tx, ty, tz], fov });
}
for (const s of args) {
  if (s.startsWith('mulut@')) {
    const t = parseFloat(s.slice(6));
    const r = await page.evaluate((t) => {
      window.__setWaktu(t);
      const { kucing, warung, THREE } = window.__dbg;
      const v = new THREE.Vector3(); kucing.gigitan.getWorldPosition(v);
      const p = warung.tempeCuri.position;
      return { mulut: [v.x, v.y, v.z].map((a) => a.toFixed(3)), tempe: [p.x, p.y, p.z].map((a) => a.toFixed(3)) };
    }, t);
    console.log(s, JSON.stringify(r));
    continue;
  }
  const t = parseFloat(s);
  const ms = await page.evaluate((t) => { const a = performance.now(); window.__setWaktu(t); return performance.now() - a; }, t);
  await page.screenshot({ path: `cek/extra/t${t.toFixed(2)}.png` });
  console.log(t, Math.round(ms) + 'ms');
}
await browser.close(); await server.close(); process.exit(0);
