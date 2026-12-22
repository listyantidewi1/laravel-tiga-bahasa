// Kartu judul & vinyet (HTML/CSS di atas kanvas).
import { clamp, easeOut } from './util.js';

export function buatOverlay() {
  const css = document.createElement('style');
  css.textContent = `
    #panggung{position:fixed;left:0;top:0;width:1280px;height:720px;overflow:hidden}
    #panggung canvas{display:block}
    #vinyet{position:absolute;inset:0;pointer-events:none;
      background:radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(20,8,0,0.38) 100%);}
    #gelap{position:absolute;inset:0;background:#120904;opacity:0;pointer-events:none}
    #judul{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
      opacity:0;pointer-events:none;font-family:Georgia,'Times New Roman',serif;color:#ffd98a;text-align:center}
    #judul .besar{font-size:118px;font-weight:bold;letter-spacing:4px;
      text-shadow:0 4px 0 #8a3a10,0 8px 24px rgba(0,0,0,0.8);transform-origin:50% 60%}
    #judul .garis{width:0;height:4px;background:linear-gradient(90deg,transparent,#ffb347,transparent);margin:18px 0 14px}
    #judul .kecil{font-family:'Trebuchet MS',Arial,sans-serif;font-size:24px;letter-spacing:10px;color:#f3e3c3;opacity:0.9}
    #judul .tempe{display:inline-block;width:70px;height:26px;border-radius:6px;margin:0 18px;vertical-align:middle;
      background:radial-gradient(circle at 30% 40%,#e0a858 0 18%,transparent 19%),radial-gradient(circle at 70% 60%,#d39040 0 16%,transparent 17%),
      radial-gradient(circle at 50% 30%,#c98838 0 12%,transparent 13%),linear-gradient(#c88a3c,#9a5e22);box-shadow:0 3px 8px rgba(0,0,0,.6)}
  `;
  document.head.appendChild(css);
  const panggung = document.createElement('div');
  panggung.id = 'panggung';
  document.body.appendChild(panggung);
  const vinyet = document.createElement('div'); vinyet.id = 'vinyet';
  const gelap = document.createElement('div'); gelap.id = 'gelap';
  const judul = document.createElement('div'); judul.id = 'judul';
  judul.innerHTML = `<div class="besar">Maling Tempe</div><div class="garis"></div><div class="kecil"><span class="tempe"></span>sebuah film pendek<span class="tempe"></span></div>`;
  panggung.append(vinyet, gelap, judul);
  const besar = judul.querySelector('.besar');
  const garis = judul.querySelector('.garis');

  function update(t, T0 = 22.3) {
    const g = clamp((t - T0) / 0.6);
    gelap.style.opacity = String(0.72 * g);
    const j = clamp((t - (T0 + 0.25)) / 0.6);
    judul.style.opacity = String(j);
    const s = 0.8 + 0.2 * easeOut(clamp((t - (T0 + 0.25)) / 0.7)) + Math.max(0, t - T0 - 1) * 0.015;
    besar.style.transform = `scale(${s})`;
    garis.style.width = `${Math.round(520 * easeOut(clamp((t - (T0 + 0.6)) / 0.8)))}px`;
  }
  return { panggung, update };
}
