import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  CLAMP,
  CLOUD_BLOCK_ANCHOR,
  COLORS,
  FONT,
  MODEL_30B_GB,
  MODEL_30B_LEFTOVER_GB,
  RAM_FREE_GB,
  RAM_TANK,
  RAM_USED_H,
  T,
  TANK_TOP,
  VRAM_FREE_GB,
  VRAM_TANK,
  VRAM_USED_H,
  WALL,
  blockSize,
  cloudFloat,
  gbToArea,
  laptopDim,
  laptopPose,
  layerHeight,
  springAt,
} from "./constants";
import { FLOOR_Y, VRAM_CX } from "./Laptop";
import { LaptopSpace, ModelBlock, Stream, TankFill } from "./parts";

const FROM = T.scene3;
const RIGHT_CX = 1530;
const pal = COLORS.model30b;

/** Cairan yang meluap dari bibir wadah dan mengalir turun di sisi luar dinding. */
const Spill: React.FC<{ x: number; f: number; start: number; side: -1 | 1 }> = ({
  x,
  f,
  start,
  side,
}) => {
  if (f < start) {
    return null;
  }
  const len = interpolate(f, [start, start + 14], [0, FLOOR_Y - TANK_TOP + 6], {
    ...CLAMP,
    easing: Easing.out(Easing.quad),
  });
  const puddle = interpolate(f, [start + 10, start + 40], [0, 80], CLAMP);
  const drops = [0, 1, 2].map((i) => {
    const t = (((f - start + i * 9) % 26) + 26) % 26;
    const p = t / 26;
    return {
      key: i,
      y: TANK_TOP + p * (FLOOR_Y - TANK_TOP),
      x: x + side * (14 + i * 5),
      o: interpolate(p, [0, 0.15, 0.85, 1], [0, 1, 1, 0]),
    };
  });
  return (
    <>
      {/* lidah cairan yang melewati bibir */}
      <div
        style={{
          position: "absolute",
          left: x - 9,
          top: TANK_TOP - 10,
          width: 18,
          height: 16,
          borderRadius: 9,
          background: pal.light,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x - 5,
          top: TANK_TOP - 4,
          width: 10,
          height: len,
          borderRadius: 5,
          background: `linear-gradient(90deg, ${pal.dark}, ${pal.light})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x - puddle / 2 + side * 10,
          top: FLOOR_Y - 7,
          width: puddle,
          height: 14,
          borderRadius: "50%",
          background: pal.dark,
          opacity: 0.9,
        }}
      />
      {drops.map((d) =>
        f - start > 6 ? (
          <div
            key={d.key}
            style={{
              position: "absolute",
              left: d.x - 5,
              top: d.y - 6,
              width: 10,
              height: 13,
              borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
              background: pal.light,
              opacity: d.o,
            }}
          />
        ) : null,
      )}
    </>
  );
};

/** Tanda silang merah yang tergambar. */
const RedX: React.FC<{ draw: number }> = ({ draw }) => {
  const circle = 2 * Math.PI * 110;
  const line = 150;
  const l1 = interpolate(draw, [0.35, 0.65], [line, 0], CLAMP);
  const l2 = interpolate(draw, [0.65, 0.95], [line, 0], CLAMP);
  return (
    <svg width={260} height={260} viewBox="0 0 260 260">
      <circle cx={130} cy={130} r={110} fill="rgba(239,68,68,0.15)" />
      <circle
        cx={130}
        cy={130}
        r={110}
        fill="none"
        stroke={COLORS.danger}
        strokeWidth={16}
        strokeDasharray={circle}
        strokeDashoffset={interpolate(draw, [0, 0.4], [circle, 0], CLAMP)}
        transform="rotate(-90 130 130)"
        strokeLinecap="round"
      />
      <line
        x1={77}
        y1={77}
        x2={183}
        y2={183}
        stroke={COLORS.danger}
        strokeWidth={24}
        strokeLinecap="round"
        strokeDasharray={line}
        strokeDashoffset={l1}
      />
      <line
        x1={183}
        y1={77}
        x2={77}
        y2={183}
        stroke={COLORS.danger}
        strokeWidth={24}
        strokeLinecap="round"
        strokeDasharray={line}
        strokeDashoffset={l2}
      />
    </svg>
  );
};

/**
 * Adegan 3 (detik 7–11): model 30B (25 GB) jatuh, kedua wadah meluap,
 * laptop bergetar, "Kehabisan memori".
 * Lanjut ke adegan 4: model ditarik keluar dan terbang ke cloud.
 * Frame di sini relatif terhadap awal Sequence (frame absolut 210).
 */
export const Scene30B: React.FC = () => {
  const f = useCurrentFrame();
  const abs = f + FROM;
  const pose = laptopPose(abs);
  const { w } = blockSize(MODEL_30B_GB); // ±447 × 335 px
  const totalArea = gbToArea(MODEL_30B_GB);

  // Balok bertumpu di dinding kanan VRAM & dinding kiri RAM.
  const restCx = (VRAM_TANK.x + VRAM_TANK.w + RAM_TANK.x) / 2;
  const RAM_STREAM_X = RAM_TANK.x + 92;

  // 1. Jatuh
  const fall = interpolate(f, [10, 24], [0, 1], {
    ...CLAMP,
    easing: Easing.in(Easing.quad),
  });
  const restBottom = interpolate(fall, [0, 1], [-420, TANK_TOP]);
  const impact = springAt(f, 24, { damping: 8, stiffness: 200 });
  const squash = f >= 24 ? (1 - impact) * 0.14 : 0;

  // 2. Menuang ke kedua wadah sampai penuh
  const vramPour = interpolate(f, [28, 40], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.quad),
  });
  const ramPour = interpolate(f, [28, 58], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.quad),
  });
  // 4a. (adegan cloud) model ditarik keluar lagi → isi wadah surut
  const drain = interpolate(f, [122, 138], [1, 0], {
    ...CLAMP,
    easing: Easing.inOut(Easing.quad),
  });
  const vramGb = VRAM_FREE_GB * vramPour * drain;
  const ramGb = RAM_FREE_GB * ramPour * drain;
  const blockH = (totalArea - gbToArea(vramGb + ramGb)) / w; // luas tetap

  const vramStream = interpolate(f, [27, 30, 38, 41], [0, 1, 1, 0], CLAMP);
  const ramStream = interpolate(f, [27, 30, 56, 59], [0, 1, 1, 0], CLAMP);

  // 3. Meluap
  const overflowOut = interpolate(f, [120, 132], [1, 0], CLAMP);
  const overflowing = f >= 40 && overflowOut > 0;
  const ramFull = interpolate(f, [56, 62], [0, 1], CLAMP);
  const bulge = ramFull * (14 + Math.sin(f * 0.6) * 4) * overflowOut;
  const wobble =
    interpolate(f, [58, 64, 118, 126], [0, 1, 1, 0], CLAMP) *
    Math.sin(f * 0.9) *
    1.3;
  const glow =
    interpolate(f, [60, 70, 118, 130], [0, 1, 1, 0], CLAMP) *
    (0.6 + 0.4 * Math.sin(f * 0.55));
  const leftover = springAt(f, 64, { damping: 12 });
  const leftoverOut = interpolate(f, [118, 128], [1, 0], CLAMP);

  // Tanda silang + teks
  const xPop = springAt(f, 70, { damping: 11 });
  const xDraw = interpolate(f, [70, 88], [0, 1], CLAMP);
  const textPop = springAt(f, 80, { damping: 12 });
  const subPop = springAt(f, 88, { damping: 14 });
  const xOut = interpolate(f, [120, 130], [1, 0], CLAMP);

  // 4b. Terbang ke cloud (dengan ukuran tetap)
  const fly = springAt(f, 138, { damping: 14, stiffness: 70 });
  const flyArc = Math.sin(Math.PI * Math.min(1, Math.max(0, fly))) * 150;
  const startX = pose.x + restCx;
  const startY = pose.y + restBottom;
  const target = {
    x: CLOUD_BLOCK_ANCHOR.x,
    y: CLOUD_BLOCK_ANCHOR.y + cloudFloat(abs),
  };
  const blockX = interpolate(fly, [0, 1], [startX, target.x]);
  const blockY = interpolate(fly, [0, 1], [startY, target.y]) - flyArc;
  const flyRotate = interpolate(fly, [0, 0.5, 1], [0, -5, 0]);

  const dim = laptopDim(abs);
  const vramH = layerHeight(vramGb, VRAM_TANK.w);
  const ramH = layerHeight(ramGb, RAM_TANK.w);
  const vramSurface = TANK_TOP + (layerHeight(VRAM_FREE_GB, VRAM_TANK.w) - vramH);
  const ramSurface = TANK_TOP + (layerHeight(RAM_FREE_GB, RAM_TANK.w) - ramH);

  // aliran luapan menempel di sisi luar dinding
  const vramOuterL = VRAM_TANK.x - WALL - 3;
  const vramOuterR = VRAM_TANK.x + VRAM_TANK.w + WALL + 3;
  const ramOuterL = RAM_TANK.x - WALL - 3;
  const ramOuterR = RAM_TANK.x + RAM_TANK.w + WALL + 3;

  return (
    <AbsoluteFill>
      <LaptopSpace frame={abs} opacity={dim}>
        <TankFill tank={VRAM_TANK} usedH={VRAM_USED_H} h={vramH} palette={pal} />
        <TankFill tank={RAM_TANK} usedH={RAM_USED_H} h={ramH} palette={pal} />
        <Stream
          x={VRAM_CX}
          top={TANK_TOP}
          bottom={vramSurface}
          width={28 * vramStream}
          palette={pal}
        />
        <Stream
          x={RAM_STREAM_X}
          top={TANK_TOP}
          bottom={ramSurface}
          width={44 * ramStream}
          palette={pal}
        />
        {overflowing ? (
          <div style={{ opacity: overflowOut }}>
            {/* gundukan cairan di atas bibir RAM */}
            <div
              style={{
                position: "absolute",
                left: RAM_TANK.x - WALL - 4,
                top: TANK_TOP - bulge,
                width: RAM_TANK.w + 2 * WALL + 8,
                height: bulge + 8,
                borderRadius: "40% 40% 6px 6px / 100% 100% 6px 6px",
                background: `linear-gradient(180deg, ${pal.light}, ${pal.dark})`,
              }}
            />
            <Spill x={vramOuterL} f={f} start={40} side={-1} />
            <Spill x={vramOuterR} f={f} start={44} side={1} />
            <Spill x={ramOuterL} f={f} start={58} side={-1} />
            <Spill x={ramOuterR} f={f} start={60} side={1} />
          </div>
        ) : null}
      </LaptopSpace>

      {f >= 10 ? (
        <ModelBlock
          cx={blockX}
          bottom={blockY}
          w={w}
          h={blockH}
          palette={pal}
          title="Model 30B"
          subtitle="(25 GB)"
          fontSize={46}
          rotate={wobble + flyRotate}
          scaleX={1 + squash * 0.5}
          scaleY={1 - squash}
          glow={glow}
          extra={
            <div
              style={{
                marginTop: 12,
                padding: "6px 16px",
                borderRadius: 12,
                background: "rgba(127,29,29,0.85)",
                color: "#fecaca",
                fontSize: 26,
                fontWeight: 800,
                opacity:
                  interpolate(leftover, [0, 0.5], [0, 1], CLAMP) * leftoverOut,
                transform: `scale(${interpolate(leftover, [0, 1], [0.6, 1])})`,
              }}
            >
              ±{Math.round(MODEL_30B_LEFTOVER_GB)} GB tidak muat
            </div>
          }
        />
      ) : null}

      {/* Tanda silang + "Kehabisan memori" */}
      <div
        style={{
          position: "absolute",
          left: RIGHT_CX - 130,
          top: 300,
          width: 260,
          height: 260,
          opacity: interpolate(xPop, [0, 0.4], [0, 1], CLAMP) * xOut,
          transform: `scale(${interpolate(xPop, [0, 1], [0.3, 1])}) rotate(${interpolate(xPop, [0, 1], [-25, 0])}deg)`,
        }}
      >
        <RedX draw={xDraw} />
      </div>
      <div
        style={{
          position: "absolute",
          left: RIGHT_CX - 380,
          width: 760,
          top: 600,
          textAlign: "center",
          fontFamily: FONT,
          opacity: xOut,
        }}
      >
        <div
          style={{
            fontSize: 72,
            fontWeight: 900,
            color: "#f87171",
            textShadow: "0 0 30px rgba(239,68,68,0.6)",
            opacity: interpolate(textPop, [0, 0.4], [0, 1], CLAMP),
            transform: `scale(${interpolate(textPop, [0, 1], [0.6, 1])})`,
          }}
        >
          Kehabisan memori
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 30,
            fontWeight: 700,
            color: COLORS.muted,
            opacity: interpolate(subPop, [0, 0.5], [0, 1], CLAMP),
          }}
        >
          butuh 25 GB &gt; total 4 GB VRAM + 16 GB RAM
        </div>
      </div>
    </AbsoluteFill>
  );
};
