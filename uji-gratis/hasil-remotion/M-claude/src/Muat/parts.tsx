import React from "react";
import {
  BlockPalette,
  FONT,
  TANK_BOTTOM,
  TankGeom,
  laptopPose,
} from "./constants";

/** Wadah posisi yang ikut bergerak/bergetar bersama laptop (koordinat lokal laptop). */
export const LaptopSpace: React.FC<{
  frame: number;
  opacity?: number;
  children: React.ReactNode;
}> = ({ frame, opacity = 1, children }) => {
  const pose = laptopPose(frame);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        opacity,
        transform: `translate(${pose.x}px, ${pose.y}px)`,
      }}
    >
      {children}
    </div>
  );
};

const blockBackground = (p: BlockPalette) =>
  [
    // garis-garis tipis = "lapisan" model
    "repeating-linear-gradient(180deg, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 16px)",
    `linear-gradient(160deg, ${p.light}, ${p.dark})`,
  ].join(", ");

/** Balok model. Posisi ditentukan oleh titik bawah-tengah (cx, bottom). */
export const ModelBlock: React.FC<{
  cx: number;
  bottom: number;
  w: number;
  h: number;
  palette: BlockPalette;
  title: string;
  subtitle: string;
  fontSize: number;
  rotate?: number;
  scaleX?: number;
  scaleY?: number;
  labelOpacity?: number;
  glow?: number;
  extra?: React.ReactNode;
}> = ({
  cx,
  bottom,
  w,
  h,
  palette,
  title,
  subtitle,
  fontSize,
  rotate = 0,
  scaleX = 1,
  scaleY = 1,
  labelOpacity = 1,
  glow = 0,
  extra,
}) => {
  const shadows = [
    "0 14px 30px rgba(0,0,0,0.45)",
    "inset 0 3px 0 rgba(255,255,255,0.35)",
  ];
  if (glow > 0) {
    shadows.push(`0 0 ${10 + 40 * glow}px rgba(239,68,68,${0.95 * glow})`);
  }
  return (
    <div
      style={{
        position: "absolute",
        left: cx - w / 2,
        top: bottom - h,
        width: w,
        height: h,
        boxSizing: "border-box",
        borderRadius: Math.min(16, h / 4),
        border: `3px solid ${glow > 0.05 ? "#ef4444" : palette.edge}`,
        background: blockBackground(palette),
        boxShadow: shadows.join(", "),
        transform: `rotate(${rotate}deg) scale(${scaleX}, ${scaleY})`,
        transformOrigin: "50% 100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
        color: palette.text,
        textAlign: "center",
        lineHeight: 1.1,
        overflow: "visible",
      }}
    >
      <div style={{ opacity: labelOpacity, fontWeight: 800, fontSize }}>
        {title}
      </div>
      <div
        style={{
          opacity: labelOpacity,
          fontWeight: 700,
          fontSize: fontSize * 0.8,
        }}
      >
        {subtitle}
      </div>
      {extra}
    </div>
  );
};

/** Isi model di dalam wadah (di atas lapisan "terpakai"). */
export const TankFill: React.FC<{
  tank: TankGeom;
  usedH: number;
  h: number;
  palette: BlockPalette;
  label?: string;
  labelOpacity?: number;
  labelColor?: string;
}> = ({ tank, usedH, h, palette, label, labelOpacity = 1, labelColor }) => {
  if (h <= 0.01) {
    return null;
  }
  const bottom = TANK_BOTTOM - usedH;
  return (
    <div
      style={{
        position: "absolute",
        left: tank.x,
        top: bottom - h,
        width: tank.w,
        height: h,
        background: `linear-gradient(180deg, ${palette.light}, ${palette.dark})`,
        boxShadow: "inset 0 3px 0 rgba(255,255,255,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 22,
        color: labelColor ?? palette.text,
      }}
    >
      {label ? <span style={{ opacity: labelOpacity }}>{label}</span> : null}
    </div>
  );
};

/** Aliran tuangan vertikal dari (x, top) ke (x, bottom). */
export const Stream: React.FC<{
  x: number;
  top: number;
  bottom: number;
  width: number;
  palette: BlockPalette;
  opacity?: number;
}> = ({ x, top, bottom, width, palette, opacity = 1 }) => {
  if (bottom - top <= 0 || width <= 0.5) {
    return null;
  }
  return (
    <div
      style={{
        position: "absolute",
        left: x - width / 2,
        top,
        width,
        height: bottom - top,
        opacity,
        borderRadius: width / 2,
        background: `linear-gradient(90deg, ${palette.dark}, ${palette.light}, ${palette.dark})`,
      }}
    />
  );
};
