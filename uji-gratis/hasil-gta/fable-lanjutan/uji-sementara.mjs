import { chromium } from 'playwright-core';
import { preview } from 'vite';
const server = await preview({ preview: { port: 5210 }, logLevel: 'error' });
let b;
for (const c of ['msedge', 'chrome']) { try { b = await chromium.launch({ channel: c, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); break; } catch {} }
const page = await b.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => console.log('ERR', e.message));
await page.goto(server.resolvedUrls.local[0] + '#uji'); await page.waitForTimeout(1500); await page.mouse.click(640, 360);
const hasil = await page.evaluate(() => {
  const u = window.uji, R = {}, dt = 1 / 50, jr = (a, c) => Math.hypot(a.x - c.x, a.z - c.z), S = [-148, -74, 0, 74, 148], pem = u.pemain;
  const dalam = (m) => u.kotak.some((k) => m.x > k.x0 && m.x < k.x1 && m.z > k.z0 && m.z < k.z1);
  const tekanE = () => { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' })); u.tombol.clear(); };
  const ulang = () => { if (pem.mobil) return; const m = u.mobil().find((o) => o.jenis === 'parkir'); pem.x = m.x + 2; pem.z = m.z; tekanE(); };
  // 1. lalu lintas 120 detik
  const ai = u.mobil().filter((m) => m.jenis === 'ai'), jalan = ai.map(() => 0), maks = ai.map(() => 0), diam = ai.map(() => 0); let dalamAI = 0;
  for (let t = 0; t < 6000; t++) {
    const l = ai.map((m) => [m.x, m.z]); u.langkah(dt);
    ai.forEach((m, k) => { const d = Math.hypot(m.x - l[k][0], m.z - l[k][1]); jalan[k] += d; diam[k] = d < 0.001 ? diam[k] + dt : 0; maks[k] = Math.max(maks[k], diam[k]); if (dalam(m)) dalamAI++; });
  }
  R.ai = { n: ai.length, jarak: jalan.map(Math.round).join(), diamMaks: maks.map(Math.round).join(), dalamAI };
  // sopir robot di kisi jalan
  ulang(); R.masuk = !!pem.mobil;
  const mk = pem.mobil; tekanE(); u.langkah(dt); R.keluar = [!pem.mobil, mk.jenis, jr(pem, mk).toFixed(1), dalam(pem)]; ulang();
  let tuju = null, macet = 0, mundur = 0; const dekat = (v) => S.reduce((a, c) => (Math.abs(c - v) < Math.abs(a - v) ? c : a));
  const setir = (nilai) => {
    const m = pem.mobil; if (!m) return; if (!tuju) tuju = [dekat(m.x), dekat(m.z)];
    if (Math.hypot(tuju[0] - m.x, tuju[1] - m.z) < 11) tuju = [[74, 0], [-74, 0], [0, 74], [0, -74]].map(([a, e]) => [tuju[0] + a, tuju[1] + e]).filter((q) => Math.abs(q[0]) < 150 && Math.abs(q[1]) < 150).sort((p, q) => nilai(q) - nilai(p))[0];
    const a = Math.atan2(tuju[0] - m.x, tuju[1] - m.z) - m.h, s = Math.atan2(Math.sin(a), Math.cos(a)), vm = Math.abs(s) > 0.3 ? 8 : Math.hypot(tuju[0] - m.x, tuju[1] - m.z) < 30 ? 13 : 26;
    u.tombol.clear(); if (s > 0.06) u.tombol.add('KeyA'); if (s < -0.06) u.tombol.add('KeyD'); u.tombol.add(m.vf < vm ? 'KeyW' : 'KeyS');
    // mundur bila tersangkut
    macet = m.laju < 1 ? macet + dt : 0; if (macet > 0.8) { mundur = 1.2; macet = 0; }
    if (mundur > 0) { mundur -= dt; u.tombol.clear(); u.tombol.add('KeyS'); u.tombol.add(s > 0 ? 'KeyD' : 'KeyA'); }
  };
  // 2. misi: antar sampai dapat uang
  let t = 0, puncak = 0;
  for (; t < 12000 && !u.uang(); t++) {
    if (!pem.mobil) { ulang(); tuju = null; }
    const T = u.misi().t, m = pem.mobil, d = jr(T, m);
    if (d < 45 && (Math.abs(T.x - m.x) < 8 || Math.abs(T.z - m.z) < 8)) { tuju = [T.x, T.z]; setir(() => 0); if (d < 5) tuju = null; }
    else { if (tuju && !(S.includes(tuju[0]) && S.includes(tuju[1]))) tuju = null; setir((q) => Math.random() * 20 - Math.hypot(q[0] - T.x, q[1] - T.z)); }
    u.langkah(dt); puncak = Math.max(puncak, m.laju);
  }
  R.misi = { uang: u.uang(), detik: Math.round(t * dt), puncak: Math.round(puncak), bintang: u.buron.level };
  // 3. buronan: tabrak pejalan lalu robot kabur
  R.kabur = [];
  for (let c = 0; c < 20; c++) {
    ulang(); tuju = null; const m = pem.mobil;
    if (!u.buron.level) { const p = u.pejalan.find((q) => q.mode !== 'jatuh'); p.mode = 'lari'; p.t = 1; p.x = m.x + Math.sin(m.h) * 2; p.z = m.z + Math.cos(m.h) * 2; m.vx = Math.sin(m.h) * 8; m.vz = Math.cos(m.h) * 8; u.buron.jeda = 0; }
    u.langkah(dt); const awal = u.buron.level, ps = u.polisi().length; let min = 999, k = 0, tinggi = 0;
    for (; k < 12000 && u.buron.level && pem.mobil; k++) {
      setir((q) => Math.min(200, ...u.polisi().map((o) => Math.hypot(o.x - q[0], o.z - q[1])))); u.langkah(dt);
      min = Math.min(min, ...u.polisi().map((o) => jr(o, pem.mobil || pem))); tinggi = Math.max(tinggi, u.buron.level);
    }
    R.kabur.push([awal, ps, tinggi, u.buron.level ? 'masih dikejar' : pem.mobil ? 'lolos' : 'tertangkap', Math.round(k * dt), Math.round(min)].join(' '));
  }
  // 4. diam saat buron
  ulang(); u.tombol.clear(); u.buron.level = 1; u.buron.aman = 0; let k = 0; for (; k < 6000 && u.buron.level; k++) u.langkah(dt);
  R.diam = { detik: Math.round(k * dt), diMobil: !!pem.mobil };
  // 5. setir ngawur 180 detik: apakah menembus gedung?
  let tembus = 0;
  for (k = 0; k < 9000; k++) {
    if (!pem.mobil) ulang();
    if (k % 60 === 0) { u.tombol.clear(); u.tombol.add(Math.random() < 0.85 ? 'KeyW' : 'KeyS'); if (Math.random() < 0.5) u.tombol.add(Math.random() < 0.5 ? 'KeyA' : 'KeyD'); }
    u.buron.level = 0; u.langkah(dt); const m = pem.mobil;
    if (m && [1.35, 0, -1.35].some((o) => dalam({ x: m.x + Math.sin(m.h) * o, z: m.z + Math.cos(m.h) * o }))) tembus++;
  }
  R.tembus = tembus;
  // 6. pejalan lari
  ulang(); u.tombol.clear(); const m = pem.mobil, p = u.pejalan.find((q) => q.mode === 'jalan'); m.x = p.x + 9; m.z = p.z; const d0 = jr(m, p);
  for (k = 0; k < 40; k++) { m.vx = -2; m.vz = 0; m.h = -Math.PI / 2; u.langkah(dt); }
  R.lari = [p.mode, d0.toFixed(1), jr(m, p).toFixed(1)];
  R.render = { calls: u.info().calls, tri: u.info().triangles };
  u.buron.level = 2; u.buron.aman = 0; u.hari(0.9); return R;
});
console.log(JSON.stringify(hasil, null, 1));
await page.waitForTimeout(7000); await page.screenshot({ path: 'cek/uji_polisi.png' });
await page.evaluate(() => window.uji.hari(0.71)); await page.waitForTimeout(400); await page.screenshot({ path: 'cek/uji_senja.png' });
await b.close(); await server.close(); process.exit(0);
