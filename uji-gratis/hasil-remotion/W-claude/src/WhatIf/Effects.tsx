import React from "react";
import { random, spring } from "remotion";
import { C, FONT_TITLE, jitter } from "./helpers";

// Teks ala komik (onomatope) dengan outline tebal dan efek "pop"
export const ComicText: React.FC<{
  text: string;
  x: number;
  y: number;
  frame: number;
  start: number;
  fps: number;
  size?: number;
  rotate?: number;
  fill?: string;
  stroke?: string;
  shake?: number;
  end?: number;
  font?: string;
}> = ({ text, x, y, frame, start, fps, size = 80, rotate = -8, fill = "#ffd166", stroke = C.outline, shake = 0, end, font = FONT_TITLE }) => {
  if (frame < start || (end !== undefined && frame > end)) return null;
  const s = spring({ frame: frame - start, fps, config: { damping: 9, stiffness: 180 } });
  const j = jitter(frame, text, shake);
  const sw = Math.max(6, size * 0.16);
  const common: React.CSSProperties = { fontFamily: font, fontSize: size, whiteSpace: "nowrap", lineHeight: 1 };
  return (
    <div
      style={{
        position: "absolute",
        left: x + j.x,
        top: y + j.y,
        transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${s})`,
      }}
    >
      <div style={{ position: "relative" }}>
        <span style={{ ...common, position: "absolute", left: 6, top: 8, color: stroke, WebkitTextStroke: `${sw}px ${stroke}` }}>{text}</span>
        <span style={{ ...common, position: "absolute", left: 0, top: 0, color: stroke, WebkitTextStroke: `${sw}px ${stroke}` }}>{text}</span>
        <span style={{ ...common, position: "relative", color: fill }}>{text}</span>
      </div>
    </div>
  );
};

// Zzz melayang
export const Zzz: React.FC<{ frame: number; x: number; y: number; opacity?: number }> = ({ frame, x, y, opacity = 1 }) => (
  <>
    {[0, 1, 2].map((i) => {
      const t = ((frame + i * 18) % 54) / 54;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x + t * 90 + Math.sin(t * 6) * 14,
            top: y - t * 150,
            fontFamily: FONT_TITLE,
            fontSize: 34 + t * 40,
            color: "#bfe3ff",
            opacity: Math.sin(t * Math.PI) * opacity,
            transform: `rotate(${-15 + t * 20}deg)`,
            WebkitTextStroke: `3px ${C.outline}`,
          }}
        >
          Z
        </div>
      );
    })}
  </>
);

// Asap yang mengepul
export const Smoke: React.FC<{ frame: number; x: number; y: number; intensity: number; spread?: number; count?: number; dark?: boolean }> = ({
  frame,
  x,
  y,
  intensity,
  spread = 160,
  count = 16,
  dark = true,
}) => {
  if (intensity <= 0) return null;
  const period = 42;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {new Array(count).fill(0).map((_, i) => {
        if (i / count > intensity) return null;
        const t = ((frame + (i * period) / count) % period) / period;
        const dx = (random(`smx${i}`) - 0.5) * spread + Math.sin(t * 5 + i) * 20;
        const r = (18 + t * 70) * (0.6 + intensity * 0.6);
        const g = dark ? Math.round(70 + t * 90) : 230;
        return (
          <circle
            key={i}
            cx={x + dx * (0.3 + t)}
            cy={y - t * (220 + intensity * 120)}
            r={r}
            fill={`rgb(${g},${g},${g + 8})`}
            stroke={C.outline}
            strokeWidth={3}
            opacity={(1 - t) * 0.85}
          />
        );
      })}
    </svg>
  );
};

// Gelombang panas
export const HeatWaves: React.FC<{ frame: number; x: number; y: number; w: number; intensity: number }> = ({ frame, x, y, w, intensity }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    {[0, 1, 2, 3].map((i) => {
      const t = ((frame + i * 9) % 36) / 36;
      const xx = x + (i + 0.5) * (w / 4);
      const yy = y - t * 110;
      return (
        <path
          key={i}
          d={`M ${xx} ${yy} q 14 -15 0 -30 q -14 -15 0 -30 q 14 -15 0 -30`}
          stroke="#ff8a3d"
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
          opacity={Math.sin(t * Math.PI) * intensity}
        />
      );
    })}
  </svg>
);

// Ledakan konfeti
export const Confetti: React.FC<{ frame: number; start: number; x: number; y: number; count?: number }> = ({ frame, start, x, y, count = 60 }) => {
  const t = frame - start;
  if (t < 0) return null;
  const colors = ["#ff5f57", "#ffd166", "#50fa7b", "#8be9fd", "#ff79c6", "#ffffff"];
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      {new Array(count).fill(0).map((_, i) => {
        const a = random(`ca${i}`) * Math.PI * 2;
        const v = 14 + random(`cv${i}`) * 22;
        const px = x + Math.cos(a) * v * t;
        const py = y + Math.sin(a) * v * t - 10 * t + 0.9 * t * t;
        return (
          <rect
            key={i}
            x={px}
            y={py}
            width={14}
            height={24}
            fill={colors[i % colors.length]}
            transform={`rotate(${t * 18 + i * 40} ${px + 7} ${py + 12})`}
            opacity={Math.max(0, 1 - t / 40)}
          />
        );
      })}
    </svg>
  );
};

// Latar garis memancar ala anime (untuk momen kaget/sorak)
export const Burst: React.FC<{ frame: number; x: number; y: number; opacity: number; color?: string }> = ({ frame, x, y, opacity, color = "#ffd166" }) => {
  if (opacity <= 0) return null;
  const n = 28;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity }}>
      {new Array(n).fill(0).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + frame * 0.01;
        const a2 = a + 0.06;
        const R = 1500;
        return (
          <path
            key={i}
            d={`M ${x + Math.cos(a) * 120} ${y + Math.sin(a) * 120} L ${x + Math.cos(a) * R} ${y + Math.sin(a) * R} L ${x + Math.cos(a2) * R} ${y + Math.sin(a2) * R} Z`}
            fill={color}
          />
        );
      })}
    </svg>
  );
};

// Bintang kilau
export const Sparkle: React.FC<{ x: number; y: number; size: number; frame: number; start: number; fps: number; color?: string }> = ({
  x,
  y,
  size,
  frame,
  start,
  fps,
  color = "#fff6a8",
}) => {
  if (frame < start) return null;
  const s = spring({ frame: frame - start, fps, config: { damping: 7 } });
  const fade = Math.max(0, 1 - (frame - start) / 24);
  return (
    <svg width={size * 2} height={size * 2} style={{ position: "absolute", left: x - size, top: y - size, opacity: fade, transform: `scale(${s}) rotate(${(frame - start) * 6}deg)` }}>
      <path
        d={`M ${size} 0 Q ${size * 1.12} ${size * 0.88} ${size * 2} ${size} Q ${size * 1.12} ${size * 1.12} ${size} ${size * 2} Q ${size * 0.88} ${size * 1.12} 0 ${size} Q ${size * 0.88} ${size * 0.88} ${size} 0 Z`}
        fill={color}
        stroke={C.outline}
        strokeWidth={3}
      />
    </svg>
  );
};

// Bohlam ide
export const Lightbulb: React.FC<{ x: number; y: number; frame: number; start: number; fps: number }> = ({ x, y, frame, start, fps }) => {
  if (frame < start) return null;
  const s = spring({ frame: frame - start, fps, config: { damping: 8, stiffness: 160 } });
  const rays = 0.6 + 0.4 * Math.sin((frame - start) * 0.8);
  return (
    <svg width={240} height={260} style={{ position: "absolute", left: x - 120, top: y - 140, transform: `scale(${s})`, overflow: "visible" }}>
      {new Array(8).fill(0).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <line
            key={i}
            x1={120 + Math.cos(a) * 70}
            y1={110 + Math.sin(a) * 70}
            x2={120 + Math.cos(a) * (95 + rays * 15)}
            y2={110 + Math.sin(a) * (95 + rays * 15)}
            stroke="#ffd166"
            strokeWidth={9}
            strokeLinecap="round"
          />
        );
      })}
      <circle cx={120} cy={105} r={52} fill="#fff27a" stroke={C.outline} strokeWidth={6} />
      <path d="M 104 120 L 112 100 L 120 118 L 128 100 L 136 120" stroke="#e0a000" strokeWidth={5} fill="none" />
      <rect x={96} y={150} width={48} height={34} rx={6} fill="#9aa4b8" stroke={C.outline} strokeWidth={6} />
    </svg>
  );
};

// Jangkrik "krik... krik..." untuk momen hening canggung
export const Cricket: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => {
  const hop = Math.abs(Math.sin(frame * 0.35)) * 16;
  return (
    <svg width={140} height={100} style={{ position: "absolute", left: x, top: y - hop, overflow: "visible" }}>
      <path d="M 40 30 Q 20 -10 10 -20 M 52 28 Q 50 -12 60 -26" stroke="#2c6e2c" strokeWidth={4} fill="none" />
      <ellipse cx={80} cy={50} rx={48} ry={22} fill="#5cbf4a" stroke={C.outline} strokeWidth={5} />
      <circle cx={42} cy={42} r={18} fill="#5cbf4a" stroke={C.outline} strokeWidth={5} />
      <circle cx={38} cy={38} r={5} fill={C.ink} />
      <path d="M 70 64 L 60 90 M 96 64 L 110 92 M 112 50 L 140 30 L 150 70" stroke={C.outline} strokeWidth={5} fill="none" strokeLinecap="round" />
    </svg>
  );
};

// Kipas sate dari anyaman bambu (dipegang Oyen, koordinat relatif terhadap tangan)
export const KipasSate: React.FC = () => (
  <g>
    <rect x={-7} y={-10} width={14} height={60} rx={5} fill="#c48a3f" stroke={C.outline} strokeWidth={4} />
    <path d="M -55 46 L 55 46 L 66 150 L -66 150 Z" fill="#e7c27d" stroke={C.outline} strokeWidth={5} strokeLinejoin="round" />
    {new Array(6).fill(0).map((_, i) => (
      <line key={`v${i}`} x1={-48 + i * 19} y1={50} x2={-56 + i * 22} y2={146} stroke="#b88a3e" strokeWidth={4} />
    ))}
    {new Array(5).fill(0).map((_, i) => (
      <line key={`h${i}`} x1={-58 - i * 1.5} y1={66 + i * 18} x2={58 + i * 1.5} y2={66 + i * 18} stroke="#b88a3e" strokeWidth={4} />
    ))}
  </g>
);

// Es batu
export const IceCube: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <g transform={`scale(${scale})`}>
    <path d="M -40 -10 L 20 -30 L 52 0 L -8 22 Z" fill="#e8fbff" stroke={C.outline} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -40 -10 L -8 22 L -8 82 L -40 50 Z" fill="#a8e6ff" stroke={C.outline} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -8 22 L 52 0 L 52 60 L -8 82 Z" fill="#c8f1ff" stroke={C.outline} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 6 40 L 34 30" stroke="white" strokeWidth={6} strokeLinecap="round" />
  </g>
);

// Sate yang "terpanggang" di atas laptop
export const Sate: React.FC<{ x: number; y: number; scale: number; frame: number }> = ({ x, y, scale, frame }) => (
  <svg width={300} height={80} style={{ position: "absolute", left: x - 150, top: y - 40, transform: `scale(${scale}) rotate(${-4 + Math.sin(frame * 0.6) * 3}deg)`, overflow: "visible" }}>
    <line x1={10} y1={40} x2={290} y2={40} stroke="#c9a46a" strokeWidth={7} strokeLinecap="round" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={50 + i * 52} y={18} width={44} height={44} rx={12} fill={i % 2 ? "#8a3b16" : "#a4491b"} stroke={C.outline} strokeWidth={5} />
    ))}
  </svg>
);
