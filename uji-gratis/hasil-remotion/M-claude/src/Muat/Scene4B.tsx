import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  CLAMP,
  COLORS,
  FONT,
  MODEL_4B_CPU_GB,
  MODEL_4B_GB,
  RAM_TANK,
  RAM_USED_H,
  T,
  TANK_BOTTOM,
  TANK_TOP,
  VRAM_FREE_GB,
  VRAM_TANK,
  VRAM_USED_H,
  blockSize,
  gbToArea,
  layerHeight,
  springAt,
} from "./constants";
import { RAM_CX, VRAM_CX } from "./Laptop";
import { LaptopSpace, ModelBlock, Stream, TankFill } from "./parts";
import { Speedometer, SPEEDOMETER_SIZE } from "./Speedometer";

const FROM = T.scene2;
const RIGHT_CX = 1530; // pusat area kanan

/**
 * Adegan 2 (detik 3–7): model 4B (3,3 GB) jatuh ke VRAM, hanya 29% yang muat,
 * sisanya (71%) tumpah ke RAM. Lalu label pembagian dan speedometer.
 * Frame di sini relatif terhadap awal Sequence (frame absolut 90).
 */
export const Scene4B: React.FC = () => {
  const f = useCurrentFrame();
  const abs = f + FROM;
  const pal = COLORS.model4b;
  const { w } = blockSize(MODEL_4B_GB); // ±162 × 122 px

  const vramFreeH = layerHeight(VRAM_FREE_GB, VRAM_TANK.w);
  const ramLayerH = layerHeight(MODEL_4B_CPU_GB, RAM_TANK.w);
  const ramSurface = TANK_BOTTOM - RAM_USED_H;

  // 1. Jatuh ke bibir wadah VRAM (lebih lebar dari mulut wadah).
  const fall = interpolate(f, [6, 18], [0, 1], {
    ...CLAMP,
    easing: Easing.in(Easing.quad),
  });
  let cx = VRAM_CX;
  let bottom = interpolate(fall, [0, 1], [-280, TANK_TOP]);
  const impact = springAt(f, 18, { damping: 9, stiffness: 220 });
  let squash = f >= 18 ? (1 - impact) * 0.22 : 0;

  // 2. Hanya ruang kosong VRAM (29% model) yang bisa terisi.
  const pour = interpolate(f, [22, 36], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.quad),
  });
  const vramFillH = vramFreeH * pour;
  let blockW = w;
  let blockH = (gbToArea(MODEL_4B_GB) - gbToArea(VRAM_FREE_GB) * pour) / w;
  const streamEnv = interpolate(f, [21, 24, 33, 37], [0, 1, 1, 0], CLAMP);

  // 3. Sisa 71% tumpah: melompat melewati dinding lalu jatuh ke RAM.
  const LAND_CX = RAM_TANK.x + 50 + w / 2;
  const HOP_END = TANK_TOP - 20;
  const hop = interpolate(f, [38, 50], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.sin),
  });
  const drop = interpolate(f, [50, 57], [0, 1], {
    ...CLAMP,
    easing: Easing.in(Easing.quad),
  });
  let rotate = 0;
  if (f >= 38) {
    cx = interpolate(hop, [0, 1], [VRAM_CX, LAND_CX]);
    const arcBottom =
      interpolate(hop, [0, 1], [TANK_TOP, HOP_END]) - 130 * 4 * hop * (1 - hop);
    bottom = interpolate(drop, [0, 1], [arcBottom, ramSurface]);
    rotate = interpolate(hop, [0, 0.5, 1], [0, 16, 0]);
    const land = springAt(f, 57, { damping: 10, stiffness: 220 });
    squash = f >= 57 ? (1 - land) * 0.16 : 0;
  }

  // 4. Menyebar menjadi lapisan di atas bagian RAM yang terpakai.
  const spread = interpolate(f, [58, 68], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  if (spread > 0) {
    blockW = interpolate(spread, [0, 1], [w, RAM_TANK.w]);
    cx = interpolate(spread, [0, 1], [LAND_CX, RAM_CX]);
    blockH = gbToArea(MODEL_4B_CPU_GB) / blockW; // luas tetap
  }
  const ramFillOpacity = interpolate(f, [64, 68], [0, 1], CLAMP);

  // Akhir adegan: model dibongkar dari memori.
  const unload = interpolate(f, [120, 132], [1, 0], {
    ...CLAMP,
    easing: Easing.in(Easing.quad),
  });
  const uiOut = interpolate(f, [116, 126], [1, 0], CLAMP);

  // Label & speedometer
  const pill = springAt(f, 64, { damping: 12 });
  const gauge = springAt(f, 68, { damping: 14 });
  const needle = springAt(f, 72, { damping: 7, stiffness: 60 }) * 9;
  const readout = springAt(f, 88, { damping: 12 });

  return (
    <AbsoluteFill>
      <LaptopSpace frame={abs}>
        <TankFill
          tank={VRAM_TANK}
          usedH={VRAM_USED_H}
          h={vramFillH * unload}
          palette={pal}
          label="29%"
          labelOpacity={interpolate(f, [34, 40], [0, 1], CLAMP)}
        />
        <Stream
          x={VRAM_CX}
          top={TANK_TOP}
          bottom={TANK_BOTTOM - VRAM_USED_H - vramFillH}
          width={26 * streamEnv}
          palette={pal}
        />
        <div style={{ opacity: ramFillOpacity }}>
          <TankFill
            tank={RAM_TANK}
            usedH={RAM_USED_H}
            h={ramLayerH * unload}
            palette={pal}
            label="71%"
            labelOpacity={interpolate(f, [68, 74], [0, 1], CLAMP)}
          />
        </div>
        {f >= 6 && f < 68 ? (
          <ModelBlock
            cx={cx}
            bottom={bottom}
            w={blockW}
            h={blockH}
            palette={pal}
            title="Model 4B"
            subtitle="(3,3 GB)"
            fontSize={26}
            rotate={rotate}
            scaleX={1 + squash * 0.6}
            scaleY={1 - squash}
            labelOpacity={interpolate(spread, [0, 0.4], [1, 0], CLAMP)}
          />
        ) : null}
      </LaptopSpace>

      {/* Label pembagian GPU/CPU */}
      <div
        style={{
          position: "absolute",
          left: RIGHT_CX - 260,
          top: 262,
          width: 520,
          height: 78,
          borderRadius: 40,
          background: "rgba(15,23,42,0.85)",
          border: "2px solid rgba(255,255,255,0.15)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          fontFamily: FONT,
          fontSize: 42,
          fontWeight: 800,
          color: COLORS.muted,
          opacity: interpolate(pill, [0, 0.5], [0, 1], CLAMP) * uiOut,
          transform: `scale(${interpolate(pill, [0, 1], [0.5, 1])})`,
        }}
      >
        <span style={{ color: COLORS.vram }}>29% GPU</span>
        <span>/</span>
        <span style={{ color: COLORS.ram }}>71% CPU</span>
      </div>

      {/* Speedometer */}
      <div
        style={{
          position: "absolute",
          left: RIGHT_CX - SPEEDOMETER_SIZE.w / 2,
          top: 368,
          width: SPEEDOMETER_SIZE.w,
          height: SPEEDOMETER_SIZE.h,
          opacity: interpolate(gauge, [0, 0.5], [0, 1], CLAMP) * uiOut,
          transform: `scale(${interpolate(gauge, [0, 1], [0.6, 1])})`,
          transformOrigin: "50% 65%",
        }}
      >
        <Speedometer value={needle} />
      </div>
      <div
        style={{
          position: "absolute",
          left: RIGHT_CX - 300,
          top: 712,
          width: 600,
          textAlign: "center",
          fontFamily: FONT,
          opacity: interpolate(readout, [0, 0.5], [0, 1], CLAMP) * uiOut,
          transform: `translateY(${(1 - readout) * 20}px)`,
        }}
      >
        <div style={{ fontSize: 60, fontWeight: 800, color: "#fbbf24" }}>
          ±9 token/detik
        </div>
        <div
          style={{
            fontSize: 25,
            fontWeight: 600,
            color: COLORS.muted,
            marginTop: 6,
          }}
        >
          sebagian besar model berjalan di CPU → lambat
        </div>
      </div>
    </AbsoluteFill>
  );
};
