// HUD: uang, bintang buronan, jam, misi, sisa waktu, laju, petunjuk, pesan, peta mini.
import { SUMBU, N, BLOK, JALAN, BATAS, gedung, taman } from './kota.js';

const CSS = `
#hud{position:fixed;inset:0;pointer-events:none;font-family:'Segoe UI',system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000,0 0 2px #000;user-select:none}
#hud .kanan{position:absolute;top:12px;right:18px;text-align:right}
#uang{font-size:30px;font-weight:800;color:#8be28b}
#bintang{font-size:30px;letter-spacing:3px;line-height:1}
#jam{font-size:15px;opacity:.9;margin-top:4px}
#misi{position:absolute;top:12px;left:50%;transform:translateX(-50%);text-align:center;background:#0009;padding:7px 18px;border-radius:10px;font-size:16px}
#sisa{font-size:24px;font-weight:700}
#peta{position:absolute;left:16px;bottom:16px;border:3px solid #fff9;border-radius:10px;background:#000}
#laju{position:absolute;right:18px;bottom:16px;font-size:28px;font-weight:700}
#petunjuk{position:absolute;bottom:20px;left:50%;transform:translateX(-50%);background:#0009;padding:6px 14px;border-radius:8px;font-size:15px;white-space:nowrap}
#pesan{position:absolute;top:32%;left:50%;transform:translate(-50%,-50%);font-size:38px;font-weight:800;transition:opacity .5s;opacity:0;white-space:nowrap}
#mulai{position:absolute;inset:0;background:#000c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;pointer-events:auto;text-align:center}
#mulai h1{font-size:64px;margin:0;letter-spacing:6px;color:#ffd400}#mulai p{margin:0;font-size:17px;line-height:1.7}#mulai b{margin-top:14px;font-size:20px}`;

export function buatHUD() {
  const akar = document.createElement('div'); akar.id = 'hud';
  akar.innerHTML = `<style>${CSS}</style>
    <div class="kanan"><div id="uang"></div><div id="bintang"></div><div id="jam"></div></div>
    <div id="misi"><div id="misiTeks"></div><div id="sisa"></div></div>
    <canvas id="peta" width="200" height="200"></canvas><div id="laju"></div><div id="petunjuk"></div><div id="pesan"></div>
    <div id="mulai"><h1>KOTA KISI</h1><p>W A S D: jalan / setir &nbsp;·&nbsp; Shift: lari &nbsp;·&nbsp; E: masuk / keluar mobil<br>Spasi: rem tangan &nbsp;·&nbsp; H: klakson<br>
    Ambil paket di titik kuning, antar ke titik hijau sebelum waktu habis.<br>Jangan menabrak orang atau mobil lain, nanti dikejar polisi!</p><b>Klik atau tekan tombol apa saja untuk mulai</b></div>`;
  document.body.appendChild(akar);
  const $ = (s) => akar.querySelector('#' + s), simpan = {};
  const tulis = (id, v, html) => { if (simpan[id] !== v) { simpan[id] = v; $(id)[html ? 'innerHTML' : 'textContent'] = v; } };

  // Peta dasar digambar sekali
  const S = 200, sk = S / (2 * BATAS), px = (v) => (v + BATAS) * sk, L = (SUMBU[N] - SUMBU[0] + JALAN) * sk;
  const dasar = document.createElement('canvas'); dasar.width = dasar.height = S; const g = dasar.getContext('2d');
  g.fillStyle = '#3c5a36'; g.fillRect(0, 0, S, S);
  g.fillStyle = '#2c2e33'; for (const s of SUMBU) { g.fillRect(px(s - 7), px(SUMBU[0] - 7), JALAN * sk, L); g.fillRect(px(SUMBU[0] - 7), px(s - 7), L, JALAN * sk); }
  g.fillStyle = '#8f8f8a'; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) g.fillRect(px(SUMBU[i] + 7), px(SUMBU[j] + 7), BLOK * sk, BLOK * sk);
  g.fillStyle = '#4d8a45'; for (const t of taman) g.fillRect(px(t.cx - 26), px(t.cz - 26), 52 * sk, 52 * sk);
  g.fillStyle = '#59616d'; for (const b of gedung) g.fillRect(px(b.x0), px(b.z0), (b.x1 - b.x0) * sk, (b.z1 - b.z0) * sk);
  const c = $('peta').getContext('2d');
  const titik = (o, warna, r) => { c.fillStyle = warna; c.beginPath(); c.arc(px(o.x), px(o.z), r, 0, 7); c.fill(); };
  let tPesan;

  return {
    sembunyiMulai() { $('mulai').style.display = 'none'; },
    atur(d) {
      tulis('uang', '$' + d.uang);
      tulis('bintang', `<span style="color:#ffd400">${'★'.repeat(d.bintang)}</span><span style="opacity:.25">${'★'.repeat(3 - d.bintang)}</span>`, true);
      $('bintang').style.opacity = d.kedip && Math.floor(performance.now() / 300) % 2 ? 0.3 : 1;
      tulis('jam', d.jam); tulis('misiTeks', d.misi); tulis('sisa', d.sisa); tulis('laju', d.laju); tulis('petunjuk', d.petunjuk);
      $('sisa').style.color = d.genting ? '#ff6a5a' : '#fff';
    },
    pesan(teks, warna = '#fff', lama = 2.5) {
      const e = $('pesan'); e.textContent = teks; e.style.color = warna; e.style.opacity = 1;
      clearTimeout(tPesan); tPesan = setTimeout(() => { e.style.opacity = 0; }, lama * 1000);
    },
    peta(d) {
      c.drawImage(dasar, 0, 0);
      for (const m of d.mobil) titik(m, m.jenis === 'polisi' ? (Math.floor(performance.now() / 250) % 2 ? '#ff3030' : '#4070ff') : m.jenis === 'ai' ? '#d8d8d8' : '#f0a030', m.jenis === 'polisi' ? 4 : 2.2);
      if (d.target) { titik(d.target, '#000', 6.5); titik(d.target, d.warna, 5); }
      c.save(); c.translate(px(d.pemain.x), px(d.pemain.z)); c.rotate(-d.pemain.h);
      c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 8); c.lineTo(-5, -5); c.lineTo(0, -2); c.lineTo(5, -5); c.closePath(); c.fill(); c.stroke(); c.restore();
    },
  };
}
