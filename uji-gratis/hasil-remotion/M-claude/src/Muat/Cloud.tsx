import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import {
  CLAMP,
  CLOUD,
  CLOUD_BLOCK_ANCHOR,
  COLORS,
  FONT,
  T,
  cloudFloat,
  springAt,
} from "./constants";

const PUFFS = [
  { cx: 410, cy: 175, r: 165 },
  { cx: 225, cy: 265, r: 130 },
  { cx: 600, cy: 250, r: 140 },
  { cx: 110, cy: 390, r: 100 },
  { cx: 715, cy: 385, r: 100 },
];

const CloudShape: React.FC = () => (
  <svg width={CLOUD.w} height={CLOUD.h} viewBox={`0 0 ${CLOUD.w} ${CLOUD.h}`}>
    <defs>
      <linearGradient id="muat-cloud-fill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#bfd7f5" />
      </linearGradient>
    </defs>
    <g fill="url(#muat-cloud-fill)">
      {PUFFS.map((p) => (
        <circle key={`${p.cx}-${p.cy}`} cx={p.cx} cy={p.cy} r={p.r} />
      ))}
      <rect x={10} y={300} width={800} height={250} rx={125} />
    </g>
    <text
      x={410}
      y={118}
      textAnchor="middle"
      fontFamily={FONT}
      fontSize={68}
      fontWeight={900}
      fill="#1e3a8a"
    >
      Cloud
    </text>
  </svg>
);

/** Adegan 4 (detik 11–15): awan muncul. Frame relatif terhadap frame absolut 330. */
export const CloudScene: React.FC = () => {
  const f = useCurrentFrame();
  const abs = f + T.scene4;
  const pop = springAt(f, 4, { damping: 13 });
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: CLOUD.x,
          top: CLOUD.y + cloudFloat(abs),
          width: CLOUD.w,
          height: CLOUD.h,
          opacity: interpolate(pop, [0, 0.4], [0, 1], CLAMP),
          transform: `scale(${interpolate(pop, [0, 1], [0.4, 1])})`,
          filter: "drop-shadow(0 0 40px rgba(125, 211, 252, 0.45))",
        }}
      >
        <CloudShape />
      </div>
    </AbsoluteFill>
  );
};

/** Lencana "muat" setelah balok 30B masuk ke awan. Frame relatif terhadap T.badge. */
export const CloudBadge: React.FC = () => {
  const f = useCurrentFrame();
  const abs = f + T.badge;
  const pop = springAt(f, 0, { damping: 11 });
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: CLOUD_BLOCK_ANCHOR.x - 200,
          top: CLOUD.y + CLOUD.h - 2 + cloudFloat(abs),
          width: 400,
          height: 66,
          borderRadius: 33,
          background: "#16a34a",
          boxShadow: "0 10px 30px rgba(22,163,74,0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          fontFamily: FONT,
          fontSize: 32,
          fontWeight: 800,
          color: "#ffffff",
          opacity: interpolate(pop, [0, 0.4], [0, 1], CLAMP),
          transform: `scale(${interpolate(pop, [0, 1], [0.4, 1])})`,
        }}
      >
        <svg width={34} height={34} viewBox="0 0 34 34">
          <circle cx={17} cy={17} r={17} fill="#ffffff" />
          <path
            d="M9 17.5 L15 23.5 L25.5 11"
            stroke={COLORS.vram}
            strokeWidth={4.5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Muat dengan mudah
      </div>
    </AbsoluteFill>
  );
};
