// Kartu judul + vinyet (HTML/CSS di atas kanvas), seluruhnya dikendalikan oleh waktu t.
import { ss, lin, E } from './util.js';

export function buatJudul(kanvas, L, T) {
  const css = document.createElement('style');
  css.textContent = `
  #layar{position:absolute;left:50%;top:50%;width:${L}px;height:${T}px;transform-origin:0 0;overflow:hidden;background:#000}
  #layar canvas{position:absolute;inset:0;display:block}
  #vinyet{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 48%,rgba(30,10,0,0) 52%,rgba(28,9,2,.5) 100%)}
  #silau{position:absolute;width:2200px;height:1500px;margin:-750px 0 0 -1100px;mix-blend-mode:screen;background:radial-gradient(ellipse closest-side,rgba(255,178,92,.62),rgba(255,140,60,.26) 32%,rgba(255,110,40,.08) 65%,rgba(255,100,30,0))}
  #gelap{position:absolute;inset:0;background:linear-gradient(180deg,rgba(40,12,2,.15),rgba(34,10,2,.1) 45%,rgba(24,7,1,.35) 100%);opacity:0}
  #judul{position:absolute;left:0;right:0;top:400px;text-align:center;font-family:"Cooper Black","Arial Rounded MT Bold","Trebuchet MS",Arial,sans-serif;font-weight:900;white-space:nowrap}
  #judul b{display:inline-block;font-size:142px;line-height:1;color:#ffd98a;letter-spacing:-2px;opacity:0;
    text-shadow:0 2px 0 #f2a63a,0 4px 0 #d98322,0 6px 0 #b8631a,0 9px 0 #7a3410,0 12px 0 #51200a,0 18px 26px rgba(0,0,0,.65)}
  #judul b.gigit{-webkit-mask:radial-gradient(circle 21px at 96% 20%,transparent 97%,#000) intersect,radial-gradient(circle 19px at 78% 6%,transparent 97%,#000) intersect,radial-gradient(circle 17px at 103% 42%,transparent 97%,#000);mask-composite:intersect;-webkit-mask-composite:source-in}
  #judul i{display:inline-block;width:38px}`;
  document.head.append(css);
  const d = (id, ke) => { const e = document.createElement('div'); e.id = id; ke.append(e); return e; };
  const layar = d('layar', document.body);
  layar.append(kanvas);
  const silau = d('silau', layar);
  d('vinyet', layar);
  const gelap = d('gelap', layar), judul = d('judul', layar), huruf = [];
  for (const c of 'Maling Tempe') {
    const e = document.createElement(c === ' ' ? 'i' : 'b');
    if (c !== ' ') { e.textContent = c; huruf.push(e); }
    judul.append(e);
  }
  huruf[huruf.length - 1].className = 'gigit'; // huruf terakhir bekas digigit
  const muat = () => { const s = Math.min(innerWidth / L, innerHeight / T); layar.style.transform = `scale(${s}) translate(-50%,-50%)`; };
  addEventListener('resize', muat); muat();
  return (t, m) => {
    silau.style.left = `${(m.x * L).toFixed(1)}px`; silau.style.top = `${(m.y * T).toFixed(1)}px`; silau.style.opacity = m.kuat.toFixed(3);
    gelap.style.opacity = ss(22.45, 22.95, t).toFixed(3);
    huruf.forEach((h, i) => {
      const a = 22.5 + i * 0.035, u = lin(a, a + 0.42, t), e = E.balik(u), g = Math.sin(t * 2.4 + i * 0.7) * 2 * ss(23, 23.4, t);
      const mendarat = Math.exp(-(((t - a - 0.3) / 0.07) ** 2)) * 0.16;
      h.style.opacity = u > 0 ? Math.min(1, u * 5).toFixed(3) : '0';
      h.style.transform = `translateY(${((1 - e) * -190 + g).toFixed(2)}px) rotate(${((1 - e) * (i % 2 ? 24 : -24) + (i % 2 ? 1.6 : -1.6)).toFixed(2)}deg) scale(${(1 + mendarat).toFixed(3)},${(1 - mendarat).toFixed(3)})`;
    });
  };
}
