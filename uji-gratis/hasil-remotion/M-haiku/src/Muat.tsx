import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Semua visual digambar dengan kode (div, SVG). Tanpa gambar, font, atau berkas eksternal.

const W = 1920;
const FONT = "'Segoe UI', system-ui, Arial, sans-serif";
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Skala balok: 1 GB = 14 px tinggi. Lebar balok tetap, jadi tinggi sebanding dengan ukuran model.
const PX_PER_GB = 14;
const BLOCK_W = 240;
const H_4B = 3.3 * PX_PER_GB; // 46,2 px
const H_30B = 25 * PX_PER_GB; // 350 px

// Wadah di dalam layar laptop (koordinat kanvas 1920x1080)
const VRAM = { left: 380, top: 560, width: 260, height: 120 };
const RAM = { left: 680, top: 480, width: 440, height: 200 };
const BASE_Y = 680; // permukaan bawah wadah

// ---------- Judul ----------
const Judul: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 20 });
  return (
    <div
      style={{
        position: "absolute",
        top: 50,
        left: 0,
        width: W,
        textAlign: "center",
        fontFamily: FONT,
        fontSize: 60,
        fontWeight: 800,
        color: "#f8fafc",
        opacity: s,
        transform: `translateY(${interpolate(s, [0, 1], [-24, 0])}px)`,
      }}
    >
      Kenapa model AI besar tidak muat di laptopku?
    </div>
  );
};

// ---------- Laptop + dua wadah ----------
const Wadah: React.FC<{
  box: typeof VRAM;
  color: string;
  bg: string;
  label: string;
  labelColor: string;
  overflow: number;
}> = ({ box, color, bg, label, labelColor, overflow }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
        boxSizing: "border-box",
        border: `4px solid ${color}`,
        borderRadius: 14,
        background: bg,
      }}
    />
    {/* Lapisan merah saat meluap */}
    <div
      style={{
        position: "absolute",
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
        boxSizing: "border-box",
        border: "4px solid #ef4444",
        borderRadius: 14,
        background: "rgba(239,68,68,0.22)",
        opacity: overflow,
      }}
    />
    <div
      style={{
        position: "absolute",
        left: box.left,
        top: box.top + box.height - 46,
        width: box.width,
        textAlign: "center",
        fontFamily: FONT,
        fontSize: 30,
        fontWeight: 700,
        color: labelColor,
      }}
    >
      {label}
    </div>
  </>
);

const Laptop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });
  // Getaran saat model 30B jatuh (detik 7-10)
  const shake =
    interpolate(frame, [235, 240, 300], [0, 16, 0], CLAMP) *
    Math.sin((frame - 235) * 1.7);
  const overflow = interpolate(frame, [236, 246], [0, 1], CLAMP);
  // Laptop meredup saat awan muncul (detik 11)
  const dim = interpolate(frame, [330, 345], [1, 0.3], CLAMP);
  const enterY = interpolate(enter, [0, 1], [40, 0]);

  return (
    <AbsoluteFill
      style={{
        opacity: enter * dim,
        transform: `translate(${shake}px, ${enterY}px)`,
      }}
    >
      {/* Badan layar */}
      <div
        style={{
          position: "absolute",
          left: 330,
          top: 220,
          width: 860,
          height: 520,
          boxSizing: "border-box",
          background: "#1e293b",
          border: "12px solid #334155",
          borderRadius: 28,
        }}
      />
      {/* Area tampilan */}
      <div
        style={{
          position: "absolute",
          left: 354,
          top: 244,
          width: 812,
          height: 472,
          background: "#0b1222",
          borderRadius: 12,
        }}
      />
      {/* Alas laptop */}
      <div
        style={{
          position: "absolute",
          left: 250,
          top: 740,
          width: 1020,
          height: 30,
          background: "#64748b",
          borderRadius: "6px 6px 40px 40px",
        }}
      />
      <Wadah
        box={VRAM}
        color="#22c55e"
        bg="rgba(34,197,94,0.16)"
        label="VRAM 4 GB"
        labelColor="#4ade80"
        overflow={overflow}
      />
      <Wadah
        box={RAM}
        color="#3b82f6"
        bg="rgba(59,130,246,0.16)"
        label="RAM 16 GB"
        labelColor="#60a5fa"
        overflow={overflow}
      />
    </AbsoluteFill>
  );
};

// ---------- Detik 3-7: Model 4B ----------
const Speedometer: React.FC = () => {
  const frame = useCurrentFrame();
  const appear = interpolate(frame, [0, 15], [0, 1], CLAMP);
  const fade = interpolate(frame, [100, 118], [1, 0], CLAMP);
  const needle = interpolate(frame, [25, 70], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  // Skala 0-30 token/detik, 9 token/detik = 0,3 dari busur
  const rot = needle * (9 / 30) * 180;
  const valueOpacity = interpolate(frame, [75, 90], [0, 1], CLAMP);

  return (
    <div
      style={{
        position: "absolute",
        left: 1290,
        top: 280,
        width: 420,
        height: 320,
        fontFamily: FONT,
        opacity: appear * fade,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          width: "100%",
          textAlign: "center",
          fontSize: 26,
          color: "#94a3b8",
        }}
      >
        Kecepatan
      </div>
      <svg
        width={420}
        height={240}
        viewBox="0 0 420 240"
        style={{ position: "absolute", top: 30, left: 0 }}
      >
        <path
          d="M 60 200 A 150 150 0 0 1 360 200"
          fill="none"
          stroke="#334155"
          strokeWidth={24}
          strokeLinecap="round"
        />
        <text x={60} y={236} textAnchor="middle" fill="#94a3b8" fontSize={22}>
          0
        </text>
        <text x={360} y={236} textAnchor="middle" fill="#94a3b8" fontSize={22}>
          30
        </text>
        <g transform={`rotate(${rot} 210 200)`}>
          <line
            x1={210}
            y1={200}
            x2={80}
            y2={200}
            stroke="#f8fafc"
            strokeWidth={8}
            strokeLinecap="round"
          />
        </g>
        <circle cx={210} cy={200} r={12} fill="#f8fafc" />
      </svg>
      <div
        style={{
          position: "absolute",
          top: 275,
          width: "100%",
          textAlign: "center",
          fontSize: 50,
          fontWeight: 700,
          color: "#facc15",
          opacity: valueOpacity,
        }}
      >
        ±9 token/detik
      </div>
    </div>
  );
};

const Model4B: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const LAND_TOP = VRAM.top - H_4B;

  // Balok jatuh ke wadah VRAM
  const drop = spring({ frame, fps, config: { damping: 20, stiffness: 120 } });
  const dropTop = interpolate(drop, [0, 1], [-120, LAND_TOP]);

  // Setelah mendarat, balok terbagi: 29% tetap di VRAM, 71% tumpah ke RAM
  const whole = interpolate(frame, [29, 30], [1, 0], CLAMP);
  const parts = interpolate(frame, [29, 30], [0, 1], CLAMP);
  const split = interpolate(frame, [30, 60], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });
  const gpuW = 0.29 * BLOCK_W;
  const cpuW = 0.71 * BLOCK_W;
  const cpuLeft = interpolate(split, [0, 1], [VRAM.left + 10 + gpuW, RAM.left + 20]);
  const cpuTop = interpolate(split, [0, 0.5, 1], [LAND_TOP, 330, RAM.top - H_4B], CLAMP);

  const pct = interpolate(frame, [40, 55], [0, 1], CLAMP) *
    interpolate(frame, [100, 118], [1, 0], CLAMP);

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: VRAM.left + 10,
          top: dropTop,
          width: BLOCK_W,
          height: H_4B,
          boxSizing: "border-box",
          background: "#f97316",
          borderRadius: 8,
          border: "2px solid #fed7aa",
          fontFamily: FONT,
          fontSize: 24,
          fontWeight: 700,
          color: "#fff7ed",
          textAlign: "center",
          lineHeight: `${H_4B - 4}px`,
          opacity: whole,
        }}
      >
        Model 4B (3,3 GB)
      </div>
      {/* Bagian GPU: tetap di VRAM */}
      <div
        style={{
          position: "absolute",
          left: VRAM.left + 10,
          top: LAND_TOP,
          width: gpuW,
          height: H_4B,
          background: "#22c55e",
          borderRadius: "8px 0 0 8px",
          opacity: parts,
        }}
      />
      {/* Bagian CPU: tumpah ke RAM */}
      <div
        style={{
          position: "absolute",
          left: cpuLeft,
          top: cpuTop,
          width: cpuW,
          height: H_4B,
          background: "#3b82f6",
          borderRadius: "0 8px 8px 0",
          opacity: parts,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 160,
          width: W,
          textAlign: "center",
          fontFamily: FONT,
          fontSize: 40,
          fontWeight: 700,
          color: "#fde68a",
          opacity: pct,
        }}
      >
        <span style={{ color: "#4ade80" }}>29% GPU</span>
        {" / "}
        <span style={{ color: "#60a5fa" }}>71% CPU</span>
      </div>
      <Speedometer />
    </>
  );
};

// ---------- Detik 7-11: Model 30B ----------
const Model30B: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const LAND_TOP = BASE_Y - H_30B;
  const s = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 25 });
  const top = interpolate(s, [0, 1], [-420, LAND_TOP]);

  const xs = spring({
    frame: Math.max(0, frame - 40),
    fps,
    config: { damping: 14 },
  });
  const xOpacity = interpolate(frame, [40, 46], [0, 1], CLAMP);
  const msgOpacity = interpolate(frame, [50, 60], [0, 1], CLAMP);

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 580,
          top,
          width: BLOCK_W,
          height: H_30B,
          boxSizing: "border-box",
          background: "linear-gradient(180deg, #c084fc, #7e22ce)",
          border: "3px solid #e9d5ff",
          borderRadius: 12,
          fontFamily: FONT,
          color: "#faf5ff",
          textAlign: "center",
          paddingTop: 240,
          fontWeight: 800,
          fontSize: 36,
          lineHeight: 1.3,
        }}
      >
        Model 30B
        <div style={{ fontSize: 30, fontWeight: 600 }}>(25 GB)</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 760 - 100,
          top: 470 - 100,
          width: 200,
          height: 200,
          opacity: xOpacity,
          transform: `scale(${xs})`,
        }}
      >
        <svg width={200} height={200} viewBox="-100 -100 200 200">
          <circle r={95} fill="#ef4444" stroke="#ffffff" strokeWidth={6} />
          <line x1={-45} y1={-45} x2={45} y2={45} stroke="#fff" strokeWidth={16} strokeLinecap="round" />
          <line x1={45} y1={-45} x2={-45} y2={45} stroke="#fff" strokeWidth={16} strokeLinecap="round" />
        </svg>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 820,
          width: W,
          textAlign: "center",
          fontFamily: FONT,
          fontSize: 56,
          fontWeight: 800,
          color: "#f87171",
          opacity: msgOpacity,
        }}
      >
        Kehabisan memori
      </div>
    </>
  );
};

// ---------- Detik 11-15: Cloud + penutup ----------
const SceneCloud: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const LAND_TOP = BASE_Y + 20 - H_30B; // dijatuhkan ke dalam awan
  const cs = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 20 });

  const d = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 16 },
    durationInFrames: 30,
  });
  const top = interpolate(d, [0, 1], [-420, LAND_TOP]);

  const closeOpacity = interpolate(frame, [50, 70], [0, 1], CLAMP);
  const fade = interpolate(frame, [60, 119], [0, 1], CLAMP);

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 1110,
          top: 190,
          width: 680,
          textAlign: "center",
          fontFamily: FONT,
          fontSize: 56,
          fontWeight: 800,
          color: "#7dd3fc",
          opacity: cs,
        }}
      >
        Cloud
      </div>
      <div
        style={{
          position: "absolute",
          left: 1110,
          top: 250,
          width: 680,
          height: 500,
          opacity: cs,
          transform: `scale(${interpolate(cs, [0, 1], [0.6, 1])})`,
        }}
      >
        <svg width={680} height={500} viewBox="0 0 680 500">
          <g fill="#e2e8f0">
            <circle cx={200} cy={320} r={110} />
            <circle cx={330} cy={220} r={140} />
            <circle cx={480} cy={260} r={120} />
            <circle cx={560} cy={350} r={90} />
            <rect x={130} y={300} width={500} height={150} rx={75} />
          </g>
        </svg>
      </div>
      <div
        style={{
          position: "absolute",
          left: 1330,
          top,
          width: BLOCK_W,
          height: H_30B,
          boxSizing: "border-box",
          background: "linear-gradient(180deg, #c084fc, #7e22ce)",
          border: "3px solid #e9d5ff",
          borderRadius: 12,
          fontFamily: FONT,
          color: "#faf5ff",
          textAlign: "center",
          paddingTop: 240,
          fontWeight: 800,
          fontSize: 36,
          lineHeight: 1.3,
        }}
      >
        Model 30B
        <div style={{ fontSize: 30, fontWeight: 600 }}>(25 GB)</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 880,
          width: W,
          textAlign: "center",
          fontFamily: FONT,
          fontSize: 52,
          fontWeight: 600,
          color: "#f8fafc",
          opacity: closeOpacity,
        }}
      >
        Model besar? Jalankan di cloud, atau pilih yang kecil.
      </div>
      {/* Layar memudar ke gelap */}
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    </>
  );
};

// ---------- Komposisi utama ----------
export const Muat: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#0f172a", overflow: "hidden" }}>
      <Sequence from={0} durationInFrames={450}>
        <Laptop />
      </Sequence>
      <Sequence from={90} durationInFrames={120}>
        <Model4B />
      </Sequence>
      <Sequence from={210} durationInFrames={120}>
        <Model30B />
      </Sequence>
      <Sequence from={330} durationInFrames={120}>
        <SceneCloud />
      </Sequence>
      <Sequence from={0} durationInFrames={450}>
        <Judul />
      </Sequence>
    </AbsoluteFill>
  );
};
