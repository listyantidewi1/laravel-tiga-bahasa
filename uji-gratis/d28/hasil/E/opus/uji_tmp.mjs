import { chromium } from 'playwright-core';
import { preview } from 'vite';
const server = await preview({ preview: { port: 5199 }, logLevel: 'error' });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => console.log('ERR', e.message));
await page.goto(server.resolvedUrls.local[0]);
await page.waitForTimeout(800);
await page.keyboard.press('Enter');
let n = 0;
while (n < 6) {
  const info = await page.evaluate(() => {
    const g = window.esTehNgebut.game;
    const p = g.pembeli.filter((q) => q.status !== 'pergi')[0];
    return p && p.tiba && Math.abs(p.x - p.tujuanX) < 2 ? p.pesanan : -1;
  });
  if (info >= 0) {
    await page.keyboard.press(String(info + 1));
    await page.waitForTimeout(400);
    await page.keyboard.press('Space');
    n++;
    if (n === 5) { await page.waitForTimeout(300); await page.screenshot({ path: 'cek/uji_levelup.png' }); }
  }
  await page.waitForTimeout(150);
}
await page.waitForTimeout(500);
await page.screenshot({ path: 'cek/uji_akhir.png' });
console.log(await page.evaluate(() => JSON.stringify({ k: window.esTehNgebut.keadaan, s: window.esTehNgebut.game.skor, l: window.esTehNgebut.game.level, n: window.esTehNgebut.game.nyawa })));
await browser.close();
await server.close();
process.exit(0);
