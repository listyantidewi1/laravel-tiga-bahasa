import React from "react";
import { interpolateColors } from "remotion";
import { jitter } from "./helpers";

// posisi tetap laptop di atas meja (koordinat dunia 1920x1080)
export const LID = { x: 860, y: 430, w: 540, h: 350 };
export const SCREEN = { x: LID.x + 20, y: LID.y + 20, w: LID.w - 40, h: LID.h - 40 };
export const SCREEN_CENTER = { x: LID.x + LID.w / 2, y: LID.y + LID.h / 2 };

export const Laptop: React.FC<{
  frame: number;
  heat?: number; // 0..1, makin panas makin merah
  shake?: number;
  children?: React.ReactNode;
}> = ({ frame, heat = 0, shake = 0, children }) => {
  const j = jitter(frame, "laptop", shake);
  const body = interpolateColors(heat, [0, 0.55, 1], ["#c7ccd6", "#e8a58c", "#ff5533"]);
  const edge = interpolateColors(heat, [0, 1], ["#2a2a35", "#5a1208"]);

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${j.x}px, ${j.y}px)` }}>
      {/* tutup + layar */}
      <div
        style={{
          position: "absolute",
          left: LID.x,
          top: LID.y,
          width: LID.w,
          height: LID.h,
          background: body,
          border: `6px solid ${edge}`,
          borderRadius: 22,
          boxSizing: "border-box",
          boxShadow: `0 0 ${20 + heat * 90}px rgba(255, ${Math.round(140 - heat * 100)}, 40, ${heat * 0.85})`,
        }}
      >
        <div style={{ position: "absolute", left: LID.w / 2 - 9, top: 4, width: 6, height: 6, borderRadius: 3, background: "#333" }} />
        <div
          style={{
            position: "absolute",
            left: 14,
            top: 14,
            width: SCREEN.w,
            height: SCREEN.h,
            background: "#0f1222",
            borderRadius: 8,
            overflow: "hidden",
          }}
        >
          {children}
        </div>
      </div>
      {/* badan/keyboard (tampak depan) */}
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1920} height={1080}>
        <path
          d={`M ${LID.x - 22} ${LID.y + LID.h - 2} L ${LID.x + LID.w + 22} ${LID.y + LID.h - 2} L ${LID.x + LID.w + 60} ${LID.y + LID.h + 30} L ${LID.x - 60} ${LID.y + LID.h + 30} Z`}
          fill={body}
          stroke={edge}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <path
          d={`M ${LID.x + 10} ${LID.y + LID.h + 8} L ${LID.x + LID.w - 10} ${LID.y + LID.h + 8}`}
          stroke={edge}
          strokeWidth={5}
          strokeDasharray="14 8"
          opacity={0.5}
        />
        <rect x={LID.x + LID.w / 2 - 50} y={LID.y + LID.h + 16} width={100} height={8} rx={4} fill={edge} opacity={0.35} />
        {/* lubang kipas di samping kanan */}
        {[0, 1, 2].map((i) => (
          <line
            key={i}
            x1={LID.x + LID.w + 18 + i * 10}
            y1={LID.y + LID.h + 8}
            x2={LID.x + LID.w + 26 + i * 10}
            y2={LID.y + LID.h + 24}
            stroke={edge}
            strokeWidth={4}
            strokeLinecap="round"
          />
        ))}
      </svg>
    </div>
  );
};
