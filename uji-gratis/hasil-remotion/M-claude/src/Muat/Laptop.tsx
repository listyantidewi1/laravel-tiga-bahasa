import React from "react";
import {
  interpolate,
  interpolateColors,
  useCurrentFrame,
} from "remotion";
import {
  BASE,
  CLAMP,
  COLORS,
  FONT,
  LAPTOP,
  LID,
  RAM_TANK,
  RAM_USED_H,
  SCREEN,
  TANK_BOTTOM,
  TANK_H,
  TANK_TOP,
  TankGeom,
  VRAM_TANK,
  VRAM_USED_H,
  WALL,
  alarmLevel,
  laptopDim,
  laptopPose,
  springAt,
  tankCx,
} from "./constants";

const Tank: React.FC<{
  tank: TankGeom;
  color: string;
  usedH: number;
  usedLines: string[];
  label: string;
  sub: string;
  appear: number;
  usedGrow: number;
  alarm: number;
}> = ({ tank, color, usedH, usedLines, label, sub, appear, usedGrow, alarm }) => {
  const wallColor = interpolateColors(alarm, [0, 1], [color, COLORS.danger]);
  const outerW = tank.w + 2 * WALL;
  return (
    <div
      style={{
        position: "absolute",
        left: tank.x - WALL,
        top: TANK_TOP - 8,
        width: outerW,
        height: TANK_H + WALL + 110,
        opacity: interpolate(appear, [0, 0.4], [0, 1], CLAMP),
        transform: `scale(${interpolate(appear, [0, 1], [0.6, 1])})`,
        transformOrigin: `50% ${TANK_H + 8}px`,
      }}
    >
      {/* badan wadah: dinding kiri/kanan/bawah, atas terbuka */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 8,
          width: outerW,
          height: TANK_H + WALL,
          boxSizing: "border-box",
          borderLeft: `${WALL}px solid ${wallColor}`,
          borderRight: `${WALL}px solid ${wallColor}`,
          borderBottom: `${WALL}px solid ${wallColor}`,
          borderBottomLeftRadius: 20,
          borderBottomRightRadius: 20,
          background: `linear-gradient(180deg, ${color}10, ${color}30)`,
          boxShadow: `0 0 30px ${color}55, 0 0 ${10 + 50 * alarm}px rgba(239,68,68,${0.8 * alarm})`,
          overflow: "hidden",
        }}
      >
        {/* lapisan yang sudah terpakai */}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: "100%",
            height: usedH * usedGrow,
            background:
              "repeating-linear-gradient(45deg, #475569 0px, #475569 10px, #3c4759 10px, #3c4759 20px)",
            boxShadow: "inset 0 2px 0 rgba(255,255,255,0.18)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT,
            color: "#e2e8f0",
            textAlign: "center",
            lineHeight: 1.15,
            overflow: "hidden",
          }}
        >
          {usedLines.map((line, i) => (
            <div
              key={line}
              style={{
                fontSize: i === 0 ? 19 : 15,
                fontWeight: i === 0 ? 700 : 500,
                opacity: interpolate(usedGrow, [0.7, 1], [0, 0.9], CLAMP),
                whiteSpace: "nowrap",
              }}
            >
              {line}
            </div>
          ))}
        </div>
      </div>
      {/* ujung bibir wadah */}
      {[0, outerW - WALL].map((x) => (
        <div
          key={x}
          style={{
            position: "absolute",
            left: x - 2,
            top: 4,
            width: WALL + 4,
            height: 8,
            borderRadius: 4,
            background: "rgba(255,255,255,0.75)",
          }}
        />
      ))}
      {/* label */}
      <div
        style={{
          position: "absolute",
          left: outerW / 2 - 150,
          width: 300,
          top: TANK_H + WALL + 20,
          textAlign: "center",
          fontFamily: FONT,
        }}
      >
        <div style={{ fontSize: 30, fontWeight: 800, color }}>{label}</div>
        <div style={{ fontSize: 19, fontWeight: 600, color: COLORS.muted }}>
          {sub}
        </div>
      </div>
    </div>
  );
};

export const Laptop: React.FC = () => {
  const frame = useCurrentFrame();
  const pose = laptopPose(frame);
  const enter = springAt(frame, 10, { damping: 15, mass: 0.9 });
  const dim = laptopDim(frame);
  const alarm = alarmLevel(frame);

  const vramAppear = springAt(frame, 32, { damping: 12 });
  const ramAppear = springAt(frame, 40, { damping: 12 });
  const usedGrow = interpolate(frame, [52, 72], [0, 1], CLAMP);
  const headerOpacity = interpolate(frame, [28, 40], [0, 1], CLAMP);

  return (
    <div
      style={{
        position: "absolute",
        left: pose.x,
        top: pose.y,
        width: LAPTOP.w,
        height: LAPTOP.h,
        opacity: interpolate(enter, [0, 0.5], [0, 1], CLAMP) * dim,
        transform: `translateY(${(1 - enter) * 140}px) scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
        transformOrigin: "50% 100%",
      }}
    >
      {/* bayangan di bawah laptop */}
      <div
        style={{
          position: "absolute",
          left: 60,
          top: LAPTOP.h - 10,
          width: LAPTOP.w - 120,
          height: 40,
          borderRadius: "50%",
          background:
            "radial-gradient(closest-side, rgba(0,0,0,0.55), rgba(0,0,0,0))",
        }}
      />
      {/* tutup layar */}
      <div
        style={{
          position: "absolute",
          left: LID.x,
          top: LID.y,
          width: LID.w,
          height: LID.h,
          borderRadius: 28,
          background: "linear-gradient(180deg, #2b3547, #1b2230)",
          boxShadow:
            "0 0 0 2px #3f4b60, inset 0 2px 0 rgba(255,255,255,0.08), 0 30px 60px rgba(0,0,0,0.35)",
        }}
      >
        {/* kamera */}
        <div
          style={{
            position: "absolute",
            left: LID.w / 2 - 4,
            top: 5,
            width: 8,
            height: 8,
            borderRadius: 4,
            background: "#0b0f17",
          }}
        />
      </div>
      {/* layar */}
      <div
        style={{
          position: "absolute",
          left: SCREEN.x,
          top: SCREEN.y,
          width: SCREEN.w,
          height: SCREEN.h,
          borderRadius: 10,
          overflow: "hidden",
          background:
            "radial-gradient(ellipse at 50% 30%, #17233f 0%, #0c1426 70%)",
        }}
      >
        {/* bilah jendela */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: SCREEN.w,
            height: 44,
            background: "rgba(255,255,255,0.04)",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            gap: 10,
            paddingLeft: 18,
            boxSizing: "border-box",
            opacity: headerOpacity,
            fontFamily: FONT,
          }}
        >
          {["#f87171", "#fbbf24", "#4ade80"].map((c) => (
            <div
              key={c}
              style={{ width: 13, height: 13, borderRadius: 7, background: c }}
            />
          ))}
          <div
            style={{
              marginLeft: 14,
              color: COLORS.muted,
              fontSize: 19,
              fontWeight: 600,
            }}
          >
            Memori laptopku
          </div>
        </div>
        {/* rona merah saat kehabisan memori */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at 50% 60%, rgba(239,68,68,0.35), rgba(239,68,68,0.12))",
            opacity: alarm,
          }}
        />
      </div>
      {/* wadah memori */}
      <Tank
        tank={VRAM_TANK}
        color={COLORS.vram}
        usedH={VRAM_USED_H}
        usedLines={["terpakai", "sistem &", "konteks"]}
        label="VRAM 4 GB"
        sub="GPU · cepat"
        appear={vramAppear}
        usedGrow={usedGrow}
        alarm={alarm}
      />
      <Tank
        tank={RAM_TANK}
        color={COLORS.ram}
        usedH={RAM_USED_H}
        usedLines={["terpakai: Windows + aplikasi"]}
        label="RAM 16 GB"
        sub="CPU · lebih lambat"
        appear={ramAppear}
        usedGrow={usedGrow}
        alarm={alarm}
      />
      {/* badan bawah / keyboard (tampak depan) */}
      <div
        style={{
          position: "absolute",
          left: BASE.x,
          top: BASE.y,
          width: BASE.w,
          height: BASE.h,
          borderRadius: "6px 6px 22px 22px",
          background: "linear-gradient(180deg, #e2e8f0, #94a3b8 70%, #64748b)",
          boxShadow: "inset 0 2px 0 rgba(255,255,255,0.8)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: BASE.w / 2 - 90,
            top: 0,
            width: 180,
            height: 11,
            borderRadius: "0 0 10px 10px",
            background: "#94a3b8",
          }}
        />
      </div>
    </div>
  );
};

// Ekspor untuk adegan lain yang butuh titik tengah wadah
export const VRAM_CX = tankCx(VRAM_TANK);
export const RAM_CX = tankCx(RAM_TANK);
export const FLOOR_Y = TANK_BOTTOM + WALL;
