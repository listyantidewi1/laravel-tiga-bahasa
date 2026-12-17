import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Ekspresi, Kucing, Pose } from "./Kucing";

const SANS = "'Segoe UI', 'Trebuchet MS', sans-serif";
const MONO = "Consolas, 'Courier New', monospace";

/* ---------------------------------- props kecil ---------------------------------- */

type Gaya = React.CSSProperties;

/* ------------------------------- komponen pembantu ------------------------------- */

const Balon: React.FC<{
  dari: number;
  sampai: number;
  x: number;
  y: number;
  kecil?: boolean;
  children?: React.ReactNode;
}> = ({ dari, sampai, x, y, kecil, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < dari || f >= sampai) return null;
  const s = spring({ frame: f - dari, fps, config: { damping: 10, mass: 0.7 } });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${s})`,
        transformOrigin: "15% 100%",
        zIndex: 70,
      }}
    >
      <div
        style={{
          background: "#fff",
          color: "#1E1B16",
          borderRadius: 26,
          padding: kecil ? "12px 24px" : "18px 32px",
          border: "5px solid #1E1B16",
          boxShadow: "8px 10px 0 rgba(0,0,0,0.3)",
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: kecil ? 32 : 42,
          whiteSpace: "nowrap",
        }}
      >
        {children}
      </div>
      <div
        style={{
          width: 0,
          height: 0,
          marginLeft: 34,
          borderTop: "22px solid #1E1B16",
          borderRight: "26px solid transparent",
        }}
      />
    </div>
  );
};

const Kata: React.FC<{
  dari: number;
  sampai?: number;
  x: number;
  y: number;
  size: number;
  color: string;
  rotate?: number;
  stroke?: string;
  children?: React.ReactNode;
}> = ({ dari, sampai, x, y, size, color, rotate = 0, stroke = "#1E1B16", children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < dari || (sampai !== undefined && f >= sampai)) return null;
  const s = spring({ frame: f - dari, fps, config: { damping: 9, mass: 0.6 } });
  const wob = Math.sin((f - dari) / 3) * 4;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: 80,
        transform: `scale(${s}) rotate(${rotate + wob}deg)`,
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: size,
        color,
        WebkitTextStroke: `3px ${stroke}`,
        whiteSpace: "nowrap",
        textShadow: "6px 8px 0 rgba(0,0,0,0.35)",
      }}
    >
      {children}
    </div>
  );
};

// Perapatan asap dari satu titik
const Asap: React.FC<{ dari: number; x: number; y: number; jumlah: number }> = ({
  dari,
  x,
  y,
  jumlah,
}) => {
  const f = useCurrentFrame();
  if (f < dari) return null;
  return (
    <>
      {Array.from({ length: jumlah }).map((_, i) => {
        const p = (f - dari + i * 11) % 56;
        const skala = 0.5 + (p / 56) * 1.7;
        const gx = Math.sin((p + i * 40) / 14) * 26;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + gx,
              top: y - p * 3.2,
              width: 54,
              height: 54,
              marginLeft: -27,
              borderRadius: "50%",
              background: "radial-gradient(circle at 40% 35%, rgba(235,235,235,0.95), rgba(160,160,160,0.55) 65%, rgba(160,160,160,0) 72%)",
              opacity: (1 - p / 56) * 0.8,
              transform: `scale(${skala})`,
              zIndex: 55,
            }}
          />
        );
      })}
    </>
  );
};

const Konfeti: React.FC<{ dari: number; jumlah?: number }> = ({ dari, jumlah = 28 }) => {
  const f = useCurrentFrame();
  if (f < dari) return null;
  const warna = ["#FF5D8F", "#FFD166", "#7DD3FC", "#86EFAC", "#C4B5FD"];
  return (
    <>
      {Array.from({ length: jumlah }).map((_, i) => {
        const p = (f - dari + i * 9) % 72;
        const x = 260 + ((i * 197) % 1420);
        const y = -50 + p * 15 + (i % 5) * 26;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 16,
              height: 16,
              background: warna[i % warna.length],
              borderRadius: i % 2 ? "50%" : 3,
              transform: `rotate(${i * 47 + f * 9}deg)`,
              opacity: Math.max(0, 1 - p / 72),
              zIndex: 65,
            }}
          />
        );
      })}
    </>
  );
};

const GarisGerak: React.FC<{ dari: number; x: number; y: number; r: number; jumlah?: number }> = ({
  dari,
  x,
  y,
  r,
  jumlah = 10,
}) => {
  const f = useCurrentFrame();
  if (f < dari) return null;
  return (
    <svg
      width={r * 2 + 80}
      height={r * 2 + 80}
      style={{ position: "absolute", left: x - r - 40, top: y - r - 40, zIndex: 50, overflow: "visible" }}
    >
      {Array.from({ length: jumlah }).map((_, i) => {
        const a = ((i * 360) / jumlah + f * 9) * (Math.PI / 180);
        const r1 = r * 0.72;
        const r2 = r * 1.05;
        const op = 0.35 + 0.45 * Math.abs(Math.sin(f * 0.4 + i));
        return (
          <line
            key={i}
            x1={r + 40 + Math.cos(a) * r1}
            y1={r + 40 + Math.sin(a) * r1}
            x2={r + 40 + Math.cos(a) * r2}
            y2={r + 40 + Math.sin(a) * r2}
            stroke="#fff"
            strokeWidth={6}
            strokeLinecap="round"
            opacity={op}
          />
        );
      })}
    </svg>
  );
};

/* --------------------------------- meja & laptop --------------------------------- */

const Meja: React.FC = () => (
  <>
    {/* lantai */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 780, bottom: 0, background: "linear-gradient(#6B4226, #452A14)" }} />
    {/* kaki meja */}
    <div style={{ position: "absolute", left: 150, top: 830, width: 42, height: 250, background: "#5B3719" }} />
    <div style={{ position: "absolute", left: 1290, top: 830, width: 42, height: 250, background: "#5B3719" }} />
    {/* permukaan meja */}
    <div
      style={{
        position: "absolute",
        left: 90,
        width: 1340,
        top: 786,
        height: 48,
        background: "linear-gradient(#B47A45, #96602F)",
        border: "6px solid #5B3719",
        borderRadius: 12,
        boxShadow: "0 12px 0 rgba(0,0,0,0.25)",
        zIndex: 30,
      }}
    />
  </>
);

const Laptop: React.FC<{ children?: React.ReactNode; style?: Gaya }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: 560, top: 505, width: 470, zIndex: 40, ...style }}>
    <div
      style={{
        margin: "0 auto",
        width: 420,
        height: 270,
        background: "#23262F",
        borderRadius: "16px 16px 4px 4px",
        border: "6px solid #3B4050",
        padding: 8,
        boxShadow: "0 10px 24px rgba(0,0,0,0.45)",
      }}
    >
      <div style={{ width: "100%", height: "100%", background: "#0E1116", borderRadius: 8, overflow: "hidden", position: "relative" }}>
        {children}
      </div>
    </div>
    <div
      style={{
        width: 500,
        height: 30,
        margin: "-2px auto 0",
        background: "linear-gradient(#5A6175, #3B4050)",
        borderRadius: "8px 8px 14px 14px",
        border: "4px solid #2E3240",
      }}
    />
  </div>
);

// rasio svg kucing = 240:260 → tinggi mengikuti lebar agar tidak melar
const TINGGI_KUCING = 422;

const PosisiKucing: Gaya = {
  position: "absolute",
  left: 1010,
  top: 435,
  width: 390,
  height: TINGGI_KUCING,
  zIndex: 20,
};

const scaleKucing = (s: number): Gaya => ({
  position: "absolute",
  left: 1010 + (390 - 390 * s) / 2,
  top: 435 + TINGGI_KUCING * (1 - s),
  width: 390 * s,
  height: TINGGI_KUCING * s,
  zIndex: 20,
});

/* ------------------------------------ ADEGAN 1 ----------------------------------- */
/* 0–3 dtk: malam, kucing mengantuk, judul muncul */

const ADEGAN1: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const napas = Math.sin(f / 9);
  const munculJudul = spring({ frame: f - 22, fps, config: { damping: 10, mass: 0.9 } });
  const goyangJudul = Math.sin(Math.max(0, f - 22) / 6) * 2;
  const subMuncul = interpolate(f, [40, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "linear-gradient(#0A0F26 0%, #1B2350 70%, #2A2150 100%)" }}>
      {/* bintang */}
      {Array.from({ length: 30 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: (i * 211 + 60) % 1920,
            top: (i * 137) % 560,
            width: 5 + (i % 3) * 2,
            height: 5 + (i % 3) * 2,
            borderRadius: "50%",
            background: "#FFF3C4",
            opacity: 0.35 + 0.55 * Math.abs(Math.sin(f / 7 + i * 1.7)),
          }}
        />
      ))}
      {/* bulan */}
      <div style={{ position: "absolute", left: 1640, top: 40, width: 140, height: 140, borderRadius: "50%", background: "radial-gradient(circle at 38% 34%, #FFF8DC, #F4D06F)", boxShadow: "0 0 80px 26px rgba(255,240,180,0.25)", zIndex: 2 }}>
        <div style={{ position: "absolute", left: 28, top: 38, width: 28, height: 28, borderRadius: "50%", background: "rgba(190,150,70,0.45)" }} />
        <div style={{ position: "absolute", left: 80, top: 80, width: 20, height: 20, borderRadius: "50%", background: "rgba(190,150,70,0.4)" }} />
      </div>

      <Kucing
        ekspresi="tidur"
        pose="turun"
        t={f}
        squashX={1 - napas * 0.02}
        squashY={1 + napas * 0.03}
        miring={7}
        style={{ ...PosisiKucing, top: 462 }}
      />
      <Meja />
      <Laptop>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: MONO, color: "#3E4A5C", fontSize: 26 }}>sistem menunggu...</span>
        </div>
      </Laptop>

      {/* Zzz */}
      {Array.from({ length: 3 }).map((_, i) => {
        const mulai = 16 + i * 16;
        const p = f - mulai;
        if (p < 0 || p > 48) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 1230 + i * 26,
              top: 560 - p * 2.4,
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 34 + i * 14,
              color: "#FFE9A8",
              opacity: 1 - p / 48,
              zIndex: 60,
              transform: `rotate(${i * 14 - 10}deg)`,
            }}
          >
            Z
          </div>
        );
      })}

      {/* judul */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 110,
          textAlign: "center",
          zIndex: 90,
          transform: `scale(${munculJudul}) rotate(${goyangJudul}deg)`,
          opacity: f < 22 ? 0 : 1,
        }}
      >
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: "#C9D4FF", letterSpacing: 6 }}>
          BAGAIMANA KALAU
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 92,
            color: "#FFD166",
            WebkitTextStroke: "3px #1E1B16",
            textShadow: "8px 10px 0 rgba(0,0,0,0.45)",
            marginTop: 8,
          }}
        >
          laptopmu bisa ngoding sendiri?
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: "#8E9BC7", marginTop: 18, opacity: subMuncul }}>
          kisah satu malam menjelang deadline
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------ ADEGAN 2 ----------------------------------- */
/* 3–7 dtk: ngetik "buatkan aplikasi!", kode muncul sendiri, bersorak */

const KODE: Array<[string, string]> = [
  ["const aplikasi = buat({", "#7DD3FC"],
  ["  judul: 'TugasKu',", "#FDE68A"],
  ["  error: 0, // percaya", "#86EFAC"],
  ["});", "#7DD3FC"],
  ["deploy(); // aman", "#F9A8D4"],
];

const ADEGAN2: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bangun = spring({ frame: f - 3, fps, config: { damping: 11, mass: 0.8 } });
  const ngetik = f >= 16 && f < 58;
  const santai = f >= 58 && f < 80;
  const gacor = f >= 80;

  const ekspresi: Ekspresi = ngetik ? "fokus" : santai ? "malas" : gacor ? "senang" : f >= 6 ? "kaget" : "tidur";
  const pose: Pose = ngetik ? "ngetik" : gacor ? "angkat" : "turun";

  const ketikan = "buatkan aplikasi!";
  const jmlHuruf = Math.max(0, Math.min(ketikan.length, Math.floor((f - 16) / 1.6)));

  const lompat = gacor ? -Math.abs(Math.sin((f - 80) * 0.42)) * 58 : 0;
  const skalaLompat = gacor ? 1 - Math.abs(Math.sin((f - 80) * 0.42)) * 0.08 : 1;
  const getarNgetik = ngetik ? Math.sin(f * 1.5) * 3 : 0;

  const kemajuan = interpolate(f, [78, 106], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // tombol "P" ngambek terbang
  const pTombol = f - 30;

  return (
    <AbsoluteFill style={{ background: "linear-gradient(#0C1130 0%, #232052 70%, #33235A 100%)" }}>
      <Kucing
        ekspresi={ekspresi}
        pose={pose}
        t={f}
        squashX={gacor ? 1.08 : 1}
        squashY={skalaLompat}
        miring={santai ? -5 : 0}
        style={{ ...scaleKucing(gacor ? 1.05 : 1), transform: `translate(${getarNgetik}px, ${lompat + (f < 10 ? 24 - bangun * 24 : 0)}px)` }}
      />
      <Meja />
      <Laptop>
        {/* layar: pengetikan lalu kode AI */}
        <div style={{ position: "absolute", inset: 0, padding: "14px 16px", fontFamily: MONO }}>
          {f < 78 ? (
            <>
              <div style={{ color: "#9CDCFE", fontSize: 30, fontWeight: 700, minHeight: 40 }}>
                {ketikan.slice(0, jmlHuruf)}
                <span style={{ opacity: Math.floor(f / 8) % 2 ? 0 : 1, color: "#FFD166" }}>|</span>
              </div>
              <div style={{ color: "#4A5568", fontSize: 20, marginTop: 10 }}>
                {ngetik ? "> menunggu perintah selesai..." : "> oke, tunggu bentar..."}
              </div>
            </>
          ) : (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <span style={{ color: "#8BE28B", fontSize: 18 }}>AI-nya lagi ngoding</span>
                <div style={{ flex: 1, height: 16, background: "#232A36", borderRadius: 8, overflow: "hidden" }}>
                  <div style={{ width: `${kemajuan}%`, height: "100%", background: "linear-gradient(90deg,#4ADE80,#FFD166)" }} />
                </div>
                <span style={{ color: "#FFD166", fontSize: 18 }}>{Math.round(kemajuan)}%</span>
              </div>
              {KODE.map(([baris, warna], i) => {
                const muncul = f >= 82 + i * 6;
                if (!muncul) return null;
                return (
                  <div key={i} style={{ color: warna, fontSize: 24, lineHeight: 1.5, transform: `translateX(${interpolate(f, [82 + i * 6, 88 + i * 6], [30, 0], { extrapolateRight: "clamp" })}px)`, opacity: interpolate(f, [82 + i * 6, 88 + i * 6], [0.2, 1], { extrapolateRight: "clamp" }) }}>
                    {baris}
                  </div>
                );
              })}
            </>
          )}
        </div>
      </Laptop>

      {/* tombol P lepas */}
      {pTombol > 0 && pTombol < 42 && (
        <div
          style={{
            position: "absolute",
            left: 760 + pTombol * 7,
            top: 690 - pTombol * 10 + 0.22 * pTombol * pTombol,
            width: 46,
            height: 46,
            background: "#E8EAF0",
            border: "4px solid #3B4050",
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 24,
            color: "#23262F",
            transform: `rotate(${Math.sin(pTombol / 5) * 25}deg)`,
            zIndex: 60,
          }}
        >
          P
        </div>
      )}

      {/* garis gerak saat ngetik cepat */}
      {ngetik && <GarisGerak dari={16} x={1010} y={790} r={120} jumlah={8} />}

      <Konfeti dari={90} />

      {/* tanda bangun */}
      <Kata dari={5} sampai={20} x={1350} y={330} size={70} color="#FF5D5D" rotate={-8}>
        !!
      </Kata>

      <Balon dari={60} sampai={78} x={960} y={280} kecil>
        Udah. Tinggal tunggu.
      </Balon>
      {gacor && (
        <Kata dari={88} x={1160} y={250} size={72} color="#FFD166" rotate={-6}>
          GACORR!!
        </Kata>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------ ADEGAN 3 ----------------------------------- */
/* 7–11 dtk: laptop kepanasan, berasap, kipas meraung, si kucing panik */

const ADEGAN3: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const amp = interpolate(f, [0, 60, 118], [0, 6, 16], { extrapolateRight: "clamp" });
  const gempaX = Math.sin(f * 1.7) * amp;
  const gempaY = Math.cos(f * 2.3) * amp * 0.5;
  const merah = 0.1 + 0.12 * Math.abs(Math.sin(f / 6)) + interpolate(f, [0, 100], [0, 0.15], { extrapolateRight: "clamp" });

  const suhu = interpolate(f, [0, 110], [29, 299], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const warnaSuhu = suhu > 150 ? "#FF4B4B" : suhu > 90 ? "#FFB020" : "#FFD166";

  const ekspresi: Ekspresi = f < 18 ? "ngantuk" : f < 34 ? "kaget" : "panik";
  const pose: Pose = f < 28 ? "turun" : f < 64 ? "satuAngkat" : f < 96 ? "tiup" : "goyang";

  const fanMasuk = spring({ frame: f - 28, fps, config: { damping: 12, mass: 0.9 } });

  return (
    <AbsoluteFill style={{ background: "linear-gradient(#160D12 0%, #2A1520 70%, #3A1B1E 100%)" }}>
      {/* rona merah panas */}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 55%, rgba(255,60,40,0.55), rgba(255,60,40,0) 60%)", opacity: merah, zIndex: 10 }} />

      <Kucing
        ekspresi={ekspresi}
        pose={pose}
        t={f}
        pipi={f >= 64 && f < 96}
        squashX={pose === "goyang" ? 1.06 : 1}
        squashY={pose === "goyang" ? 0.94 : 1}
        miring={f >= 64 && f < 96 ? -8 : 0}
        tailExtra={pose === "goyang" ? Math.sin(f * 1.2) * 25 : 0}
        style={{ ...PosisiKucing, transform: `translate(${Math.sin(f * 1.9) * (pose === "goyang" ? 8 : 2)}px, 0)` }}
      />
      <Meja />
      <Laptop style={{ transform: `translate(${gempaX}px, ${gempaY}px)` }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgba(255,80,40,0.35), rgba(120,10,10,0.5))" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: MONO, color: "#FFC9B0", fontSize: 26 }}>CPU: stres... stres...</span>
        </div>
      </Laptop>

      <Asap dari={6} x={795} y={505} jumlah={Math.min(8, 2 + Math.floor(f / 18))} />

      {/* pengukur suhu */}
      <div style={{ position: "absolute", left: 1330, top: 60, width: 480, zIndex: 75 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: "#fff", marginBottom: 8 }}>
          SUHU CPU: <span style={{ color: warnaSuhu }}>{Math.round(suhu)}°C</span>
        </div>
        <div style={{ height: 34, background: "#1A1A22", border: "4px solid #fff", borderRadius: 17, overflow: "hidden" }}>
          <div style={{ width: `${Math.min(100, (suhu / 300) * 100)}%`, height: "100%", background: `linear-gradient(90deg, #FFD166, ${warnaSuhu})`, transition: "none" }} />
        </div>
      </div>

      {/* kipas berdiri */}
      {f >= 28 && f < 64 && (
        <div style={{ position: "absolute", left: 890, top: 400, transform: `translateX(${(1 - fanMasuk) * 300}px)`, zIndex: 45 }}>
          <div style={{ width: 150, height: 150, borderRadius: "50%", background: "rgba(30,27,22,0.25)", border: "6px solid #2E3240", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: "50%", top: "50%", width: 130, height: 34, marginLeft: -65, marginTop: -17, background: "#7DD3FC", borderRadius: 17, transform: `rotate(${f * 40}deg)` }} />
            <div style={{ position: "absolute", left: "50%", top: "50%", width: 130, height: 34, marginLeft: -65, marginTop: -17, background: "#7DD3FC", borderRadius: 17, transform: `rotate(${f * 40 + 60}deg)` }} />
            <div style={{ position: "absolute", left: "50%", top: "50%", width: 130, height: 34, marginLeft: -65, marginTop: -17, background: "#7DD3FC", borderRadius: 17, transform: `rotate(${f * 40 + 120}deg)` }} />
            <div style={{ position: "absolute", left: "50%", top: "50%", width: 22, height: 22, marginLeft: -11, marginTop: -11, borderRadius: "50%", background: "#2E3240" }} />
          </div>
          <div style={{ width: 20, height: 150, background: "#2E3240", margin: "0 auto" }} />
          <div style={{ width: 120, height: 24, background: "#2E3240", borderRadius: 10, margin: "0 auto" }} />
        </div>
      )}
      {/* tiupan angin */}
      {f >= 28 && f < 64 && (
        <svg width={320} height={220} style={{ position: "absolute", left: 700, top: 520, zIndex: 46 }}>
          {[0, 1, 2].map((i) => {
            const p = ((f - 28) * 2.2 + i * 12) % 36;
            return (
              <path
                key={i}
                d={`M ${40 + p * 6} ${40 + i * 55} q 60 -26 130 0`}
                stroke="#BFE9FF"
                strokeWidth={9}
                fill="none"
                strokeLinecap="round"
                opacity={Math.max(0, 1 - p / 36) * 0.9}
              />
            );
          })}
        </svg>
      )}
      {/* hembusan pipi */}
      {f >= 64 && f < 96 && (
        <svg width={360} height={220} style={{ position: "absolute", left: 720, top: 540, zIndex: 46 }}>
          {[0, 1, 2].map((i) => {
            const p = ((f - 64) * 2 + i * 11) % 33;
            return (
              <circle
                key={i}
                cx={40 + p * 9}
                cy={60 + i * 45}
                r={10 + p * 1.4}
                fill="#DFF3FF"
                opacity={Math.max(0, 1 - p / 33) * 0.8}
              />
            );
          })}
        </svg>
      )}

      {/* bongkahan es */}
      {f >= 96 &&
        (() => {
          const esJatuh = spring({ frame: f - 96, fps, config: { damping: 9, mass: 0.6 } });
          return (
            <div
              style={{
                position: "absolute",
                left: 700,
                top: -160 + esJatuh * 955,
                width: 140,
                height: 96,
                background: "linear-gradient(160deg, #CFF3FF, #7DD3FC)",
                border: "5px solid #4FB6DE",
                borderRadius: 18,
                transform: `rotate(${interpolate(esJatuh, [0, 1], [-14, -4])}deg)`,
                zIndex: 48,
                boxShadow: "inset -10px -8px 0 rgba(255,255,255,0.5)",
              }}
            />
          );
        })()}
      {f >= 104 && f < 116 && (
        <Kata dari={104} x={640} y={430} size={78} color="#7DD3FC" rotate={-10}>
          PLAK!
        </Kata>
      )}

      {/* keringat */}
      {f >= 34 &&
        [0, 1, 2].map((i) => {
          const p = (f + i * 13) % 30;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 1080 + i * 120 + Math.sin(p / 5) * 24,
                top: 380 - p * 2.4,
                width: 16,
                height: 22,
                background: "#7DD3FC",
                borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
                opacity: Math.max(0, 1 - p / 30),
                zIndex: 60,
              }}
            />
          );
        })}

      <Kata dari={18} sampai={34} x={1280} y={330} size={80} color="#FF5D5D" rotate={6}>
        ?!
      </Kata>
      <Balon dari={36} sampai={100} x={960} y={230}>
        LAPTOPNYA KEPANASAN!!
      </Balon>
      {f >= 28 && f < 64 && (
        <Kata dari={30} x={870} y={330} size={44} color="#BFE9FF" rotate={8}>
          NGEEEEENG!!
        </Kata>
      )}
      {pose === "goyang" && <GarisGerak dari={96} x={1180} y={560} r={210} jumlah={12} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------ ADEGAN 4 ----------------------------------- */
/* 11–15 dtk: "Kehabisan memori", punchline, Bersambung..., memudar */

const ADEGAN4: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const dialog = spring({ frame: f - 4, fps, config: { damping: 10, mass: 0.7 } });
  const jatuh = spring({ frame: f - 26, fps, config: { damping: 13, mass: 1.1 } });
  const rotasiJatuh = interpolate(jatuh, [0, 1], [0, 72]);
  const geserJatuh = interpolate(jatuh, [0, 1], [0, 1]);
  const geserX = geserJatuh * 20;
  const geserY = Math.sin(Math.min(1, jatuh) * Math.PI) * -50 + geserJatuh * 60;

  const ekspresi: Ekspresi = f < 14 ? "kaget" : f < 74 ? "pusing" : "tidur";
  const pose: Pose = f < 26 ? "turun" : "tiup";

  const bersambung = spring({ frame: f - 94, fps, config: { damping: 12, mass: 0.8 } });

  return (
    <AbsoluteFill style={{ background: "linear-gradient(#101426 0%, #1C1E38 70%, #262040 100%)" }}>
      <Kucing
        ekspresi={ekspresi}
        pose={pose}
        t={f}
        squashX={f >= 26 ? 1.07 : 1}
        squashY={f >= 26 ? 0.93 : 1}
        style={{
          ...PosisiKucing,
          transform: `translate(${geserX}px, ${geserY}px) rotate(${rotasiJatuh}deg)`,
          transformOrigin: "50% 100%",
        }}
      />
      <Meja />
      <Laptop>
        {/* layar biru kehabisan memori */}
        <div style={{ position: "absolute", inset: 0, background: "#A8CBEA", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${dialog})` }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: "20px 40px", textAlign: "center", boxShadow: "0 8px 20px rgba(0,0,0,0.25)", border: "4px solid #4A6E96" }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: "#3E6FA8", lineHeight: 1 }}>:(</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#22344A", marginTop: 8 }}>Kehabisan memori</div>
            <div style={{ fontFamily: MONO, fontSize: 18, color: "#5A7391", marginTop: 6 }}>laptopmu memilih untuk tidur</div>
          </div>
        </div>
      </Laptop>

      {/* jatuh */}
      {f >= 26 && f < 46 && <GarisGerak dari={26} x={1420} y={720} r={200} jumlah={9} />}
      {f >= 44 && f < 60 && (
        <Kata dari={44} x={1330} y={560} size={80} color="#FFD166" rotate={-8}>
          GUBRAK!
        </Kata>
      )}

      {/* laptop ikut mengantuk — kejutan balik dari adegan 1 */}
      {Array.from({ length: 3 }).map((_, i) => {
        const mulai = 62 + i * 16;
        const p = f - mulai;
        if (p < 0 || p > 48) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 810 + i * 24,
              top: 460 - p * 2.2,
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 34 + i * 12,
              color: "#BFE9FF",
              opacity: 1 - p / 48,
              zIndex: 60,
              transform: `rotate(${i * 12 - 12}deg)`,
            }}
          >
            Z
          </div>
        );
      })}

      <Balon dari={58} sampai={110} x={960} y={260} kecil>
        Ya udah... rebahan dulu. Tugas? Besok.
      </Balon>

      {/* bersambung */}
      {f >= 94 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 130,
            textAlign: "center",
            zIndex: 95,
            transform: `scale(${bersambung})`,
          }}
        >
          <span
            style={{
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 96,
              color: "#fff",
              WebkitTextStroke: "3px #1E1B16",
              textShadow: "8px 10px 0 rgba(0,0,0,0.45)",
              letterSpacing: 4,
            }}
          >
            Bersambung...
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* --------------------------------- komposisi utama -------------------------------- */

export const WhatIfVideo: React.FC = () => {
  const f = useCurrentFrame();
  const pudarMasuk = interpolate(f, [0, 8], [1, 0], { extrapolateRight: "clamp" });
  const pudarKeluar = interpolate(f, [418, 446], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1026", fontFamily: SANS, overflow: "hidden" }}>
      <Sequence from={0} durationInFrames={90}>
        <ADEGAN1 />
      </Sequence>
      <Sequence from={90} durationInFrames={120}>
        <ADEGAN2 />
      </Sequence>
      <Sequence from={210} durationInFrames={120}>
        <ADEGAN3 />
      </Sequence>
      <Sequence from={330} durationInFrames={120}>
        <ADEGAN4 />
      </Sequence>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: Math.max(pudarMasuk, pudarKeluar), pointerEvents: "none", zIndex: 200 }} />
    </AbsoluteFill>
  );
};
