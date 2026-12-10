import React from "react";
import { AbsoluteFill, random } from "remotion";
import { C, DESK_TOP, FONT_TITLE } from "./helpers";
import { SCREEN_CENTER } from "./Laptop";

// Kamera: zoom ke titik fokus + guncangan
export const Camera: React.FC<{
  zoom?: number;
  fx?: number;
  fy?: number;
  shakeX?: number;
  shakeY?: number;
  children: React.ReactNode;
}> = ({ zoom = 1, fx = 960, fy = 540, shakeX = 0, shakeY = 0, children }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: "#0b0d24" }}>
    <AbsoluteFill
      style={{
        transformOrigin: `${fx}px ${fy}px`,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${zoom})`,
      }}
    >
      {children}
    </AbsoluteFill>
  </AbsoluteFill>
);

// Dinding kamar malam hari: jendela, bulan, bintang, jam dinding
export const Room: React.FC<{ frame: number; clockMin?: number }> = ({ frame, clockMin = 47 }) => {
  const stars = new Array(14).fill(0).map((_, i) => ({
    x: 110 + random(`sx${i}`) * 320,
    y: 130 + random(`sy${i}`) * 280,
    r: 2 + random(`sr${i}`) * 3,
    tw: 0.4 + 0.6 * Math.abs(Math.sin(frame / 9 + i * 1.7)),
  }));
  const minA = (clockMin / 60) * 360;
  const hourA = ((2 + clockMin / 60) / 12) * 360;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #1c2152 0%, #2b2f6e 60%, #34307a 100%)" }} />
      {/* motif wallpaper */}
      <svg width={1920} height={1080} style={{ position: "absolute", opacity: 0.08 }}>
        {new Array(12).fill(0).map((_, i) => (
          <line key={i} x1={i * 170} y1={0} x2={i * 170} y2={1080} stroke="white" strokeWidth={14} />
        ))}
      </svg>

      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* jendela */}
        <rect x={90} y={110} width={360} height={320} rx={14} fill="#0a0d2e" stroke="#151a45" strokeWidth={16} />
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff6c8" opacity={s.tw} />
        ))}
        <circle cx={355} cy={190} r={46} fill="#fff1b8" />
        <circle cx={378} cy={176} r={42} fill="#0a0d2e" />
        <line x1={270} y1={110} x2={270} y2={430} stroke="#151a45" strokeWidth={12} />
        <line x1={90} y1={270} x2={450} y2={270} stroke="#151a45" strokeWidth={12} />
        {/* tirai */}
        <path d="M 70 90 L 160 90 Q 140 260 170 450 L 70 450 Z" fill="#7b3fa0" />
        <path d="M 470 90 L 380 90 Q 400 260 370 450 L 470 450 Z" fill="#7b3fa0" />
        <rect x={60} y={80} width={420} height={18} rx={9} fill="#4a235f" />

        {/* jam dinding: 02.47 */}
        <circle cx={1700} cy={180} r={86} fill="#fdf6e3" stroke={C.outline} strokeWidth={10} />
        {new Array(12).fill(0).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={1700 + Math.sin(a) * 66}
              y1={180 - Math.cos(a) * 66}
              x2={1700 + Math.sin(a) * 76}
              y2={180 - Math.cos(a) * 76}
              stroke={C.outline}
              strokeWidth={i % 3 === 0 ? 7 : 3}
            />
          );
        })}
        <line x1={1700} y1={180} x2={1700} y2={140} stroke={C.outline} strokeWidth={9} strokeLinecap="round" transform={`rotate(${hourA} 1700 180)`} />
        <line x1={1700} y1={180} x2={1700} y2={118} stroke="#d92b2b" strokeWidth={6} strokeLinecap="round" transform={`rotate(${minA} 1700 180)`} />
        <circle cx={1700} cy={180} r={8} fill={C.outline} />

        {/* poster */}
        <g transform="rotate(4 1640 420)">
          <rect x={1540} y={330} width={210} height={160} rx={8} fill="#ffd166" stroke={C.outline} strokeWidth={6} />
          <text x={1645} y={405} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={54} fill={C.outline}>
            {"</>"}
          </text>
          <text x={1645} y={458} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={26} fill="#d9701a">
            NGODING!
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// cahaya layar laptop yang menyinari ruangan
export const Glow: React.FC<{ color: string; strength: number }> = ({ color, strength }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at ${SCREEN_CENTER.x}px ${SCREEN_CENTER.y}px, ${color} 0%, transparent 55%)`,
      opacity: strength,
      mixBlendMode: "screen",
      pointerEvents: "none",
    }}
  />
);

export const Vignette: React.FC<{ amount: number }> = ({ amount }) => (
  <AbsoluteFill
    style={{
      background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,10,0.9) 100%)",
      opacity: amount,
    }}
  />
);

// Meja kayu + gelas kopi
export const Desk: React.FC<{ frame: number }> = ({ frame }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    <rect x={-10} y={DESK_TOP} width={1940} height={44} fill="#b9794a" stroke={C.outline} strokeWidth={6} />
    <rect x={-10} y={DESK_TOP + 44} width={1940} height={260} fill="#8a5232" stroke={C.outline} strokeWidth={6} />
    <path d={`M 0 ${DESK_TOP + 110} Q 400 ${DESK_TOP + 98} 800 ${DESK_TOP + 112} T 1920 ${DESK_TOP + 104}`} stroke="#6e3e24" strokeWidth={5} fill="none" />
    <path d={`M 0 ${DESK_TOP + 190} Q 500 ${DESK_TOP + 178} 1000 ${DESK_TOP + 194} T 1920 ${DESK_TOP + 182}`} stroke="#6e3e24" strokeWidth={5} fill="none" />
    {/* gelas kopi */}
    <g>
      {[0, 1].map((i) => {
        const t = ((frame + i * 25) % 50) / 50;
        return (
          <path
            key={i}
            d={`M ${215 + i * 26} ${720 - t * 70} q 12 -16 0 -32 q -12 -16 0 -32`}
            stroke="white"
            strokeWidth={6}
            fill="none"
            strokeLinecap="round"
            opacity={Math.sin(t * Math.PI) * 0.5}
          />
        );
      })}
      <path d="M 280 750 q 44 4 40 32 q -4 26 -40 22" stroke={C.outline} strokeWidth={10} fill="none" />
      <path d="M 190 730 L 290 730 L 282 818 Q 240 828 198 818 Z" fill="#f4f4f4" stroke={C.outline} strokeWidth={6} strokeLinejoin="round" />
      <ellipse cx={240} cy={732} rx={50} ry={9} fill="#5a3218" stroke={C.outline} strokeWidth={4} />
      <text x={240} y={790} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={22} fill="#d9701a">
        KOPI
      </text>
    </g>
  </svg>
);
