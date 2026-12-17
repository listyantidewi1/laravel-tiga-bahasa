import React from "react";
import { COLORS, FONT } from "./constants";

const MAX = 50; // skala 0–50 token/detik
const SIZE = { w: 460, h: 350 };
const CX = 230;
const CY = 225;
const R = 180;

// sudut 0° = ke atas, positif = searah jarum jam; rentang −120°…+120°
const angleOf = (v: number) => -120 + (240 * v) / MAX;
const point = (deg: number, r: number) => {
  const rad = (deg * Math.PI) / 180;
  return { x: CX + r * Math.sin(rad), y: CY - r * Math.cos(rad) };
};
const arc = (v0: number, v1: number, r: number) => {
  const a = point(angleOf(v0), r);
  const b = point(angleOf(v1), r);
  const large = angleOf(v1) - angleOf(v0) > 180 ? 1 : 0;
  return `M ${a.x} ${a.y} A ${r} ${r} 0 ${large} 1 ${b.x} ${b.y}`;
};

export const Speedometer: React.FC<{ value: number }> = ({ value }) => {
  const zones: { from: number; to: number; color: string }[] = [
    { from: 0, to: 10, color: COLORS.danger },
    { from: 10, to: 25, color: "#f59e0b" },
    { from: 25, to: MAX, color: COLORS.vram },
  ];
  const ticks = Array.from({ length: MAX / 5 + 1 }, (_, i) => i * 5);
  const needle = angleOf(Math.max(-2, Math.min(MAX + 2, value)));
  return (
    <svg width={SIZE.w} height={SIZE.h} viewBox={`0 0 ${SIZE.w} ${SIZE.h}`}>
      <path
        d={arc(0, MAX, R)}
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={34}
        fill="none"
      />
      {zones.map((z) => (
        <path
          key={z.from}
          d={arc(z.from, z.to, R)}
          stroke={z.color}
          strokeWidth={22}
          fill="none"
          opacity={0.9}
        />
      ))}
      {ticks.map((t) => {
        const major = t % 10 === 0;
        const a = point(angleOf(t), R - 22);
        const b = point(angleOf(t), R - (major ? 42 : 32));
        const l = point(angleOf(t), R - 66);
        return (
          <g key={t}>
            <line
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="#cbd5e1"
              strokeWidth={major ? 4 : 2}
              strokeLinecap="round"
            />
            {major ? (
              <text
                x={l.x}
                y={l.y + 8}
                textAnchor="middle"
                fontFamily={FONT}
                fontSize={22}
                fontWeight={700}
                fill="#cbd5e1"
              >
                {t}
              </text>
            ) : null}
          </g>
        );
      })}
      <text
        x={CX}
        y={CY + 72}
        textAnchor="middle"
        fontFamily={FONT}
        fontSize={22}
        fontWeight={600}
        fill={COLORS.muted}
      >
        token/detik
      </text>
      <g transform={`rotate(${needle} ${CX} ${CY})`}>
        <polygon
          points={`${CX - 9},${CY} ${CX},${CY - R + 30} ${CX + 9},${CY}`}
          fill="#f8fafc"
        />
      </g>
      <circle cx={CX} cy={CY} r={18} fill="#f8fafc" />
      <circle cx={CX} cy={CY} r={8} fill="#0f172a" />
    </svg>
  );
};

export const SPEEDOMETER_SIZE = SIZE;
