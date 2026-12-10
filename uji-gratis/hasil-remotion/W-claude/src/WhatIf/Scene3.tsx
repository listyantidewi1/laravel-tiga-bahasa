import React from "react";
import { AbsoluteFill, Easing, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Burst, ComicText, HeatWaves, IceCube, KipasSate, Sate, Smoke, Sparkle } from "./Effects";
import { C, ip, jitter } from "./helpers";
import { LID, Laptop } from "./Laptop";
import { Expression, Oyen } from "./Oyen";
import { HotScreen } from "./Screens";
import { Camera, Desk, Glow, Room, Vignette } from "./Stage";

export const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const SHOCK = 8;
  const FAN = 22; // mulai mengipasi pakai kipas sate
  const SATE = 38;
  const THROW = 64; // kipas dibuang
  const SLAM = 80; // es batu dihantamkan
  const HIT = 86;
  const PANIC = 92;

  const heat = ip(f, [0, 105], [0.3, 1]);
  const fanning = f >= FAN && f < THROW;
  const smokeLevel = Math.min(1, heat + (fanning ? ip(f, [FAN, THROW], [0.1, 0.5]) : 0));

  // --- pose Oyen ---
  let expression: Expression = "happy";
  let armL = -210 + Math.sin(f * 0.9) * 18;
  let armR = 210 - Math.sin(f * 0.9) * 18;
  let lenL = 175;
  let lenR = 175;
  let squash = 1;
  let y = 0;
  let lean = 0;
  let shake = 0;
  let rightItem: React.ReactNode = null;

  if (f >= SHOCK) {
    const s = spring({ frame: f - SHOCK, fps, config: { damping: 6, stiffness: 230 } });
    expression = "shock";
    squash = 1 + 0.3 * (1 - s);
    y = -60 * (1 - s);
    armL = 140;
    armR = -140;
    lenL = 165;
    lenR = 165;
  }
  if (f >= FAN) {
    expression = "panic";
    shake = 2.5;
    const pop = spring({ frame: f - FAN, fps, config: { damping: 9 } });
    if (f < THROW) {
      armR = -92 + 30 * Math.sin(f * 1.6);
      lenR = 160;
      rightItem = (
        <g transform={`scale(${pop * 1.35})`}>
          <KipasSate />
        </g>
      );
    }
    armL = 140 + 32 * Math.sin(f * 1.2);
    lenL = 165;
    squash = 1 + 0.04 * Math.sin(f * 1.6);
  }
  if (f >= THROW + 2 && f < HIT + 8) {
    // es batu diangkat tinggi... lalu dihantamkan
    expression = f < SLAM ? "determined" : "panic";
    const up = spring({ frame: f - THROW - 2, fps, config: { damping: 12 } });
    const down = ip(f, [SLAM, HIT], [0, 1], Easing.in(Easing.cubic));
    armR = -92 - 58 * up + 95 * down;
    lenR = 175 + 25 * down;
    const melt = ip(f, [HIT, HIT + 8], [1.5, 0]);
    rightItem = <IceCube scale={melt} />;
    squash = f < SLAM ? 1 + 0.08 * up : 1 - 0.12 * down;
  }
  if (f >= PANIC) {
    // panik total: lari di tempat sambil melambai-lambai
    expression = "panic";
    armL = 150 + 35 * Math.sin(f * 1.3);
    armR = -150 + 35 * Math.sin(f * 1.3 + 1.5);
    lenL = 175;
    lenR = 175;
    lean = 7 * Math.sin(f * 0.9);
    y = -Math.abs(Math.sin(f * 0.9)) * 34;
    squash = 1 + 0.08 * Math.cos(f * 1.8);
    shake = 4;
  }

  const camJ = jitter(f, "cam3", f > 10 ? heat * 5 + (f >= HIT && f < HIT + 8 ? 14 : 0) : 0);
  const glow = interpolateColors(heat, [0.3, 1], ["#ff9a5a", "#ff2a10"]);
  const flicker = f > 108 ? (Math.floor(f / 2) % 2 === 0 ? 0.8 : 0) : 0;

  // kipas yang dilempar terbang keluar layar
  const throwT = f - THROW;

  return (
    <AbsoluteFill>
      <Camera zoom={1.02} fx={900} fy={600} shakeX={camJ.x} shakeY={camJ.y}>
        <Room frame={f + 210} />
        <Burst frame={f} x={620} y={460} color="#ff6b4a" opacity={ip(f, [SHOCK, SHOCK + 3, FAN], [0, 0.35, 0]) + (f >= PANIC ? 0.25 : 0)} />
        <Glow color={glow} strength={0.3 + heat * 0.45} />
        <Desk frame={f + 210} />
        <HeatWaves frame={f} x={LID.x} y={LID.y - 10} w={LID.w} intensity={heat} />
        <Laptop frame={f} heat={heat} shake={heat * 7}>
          <HotScreen frame={f} heat={heat} />
          <div style={{ position: "absolute", inset: 0, background: "white", opacity: flicker }} />
        </Laptop>
        {f >= SATE ? (
          <Sate x={LID.x + LID.w / 2} y={LID.y - 22} scale={spring({ frame: f - SATE, fps, config: { damping: 8 } })} frame={f} />
        ) : null}
        <Smoke frame={f} x={LID.x + LID.w / 2} y={LID.y - 10} intensity={smokeLevel} spread={300} />
        <Smoke frame={f + 13} x={LID.x + LID.w + 40} y={LID.y + LID.h + 10} intensity={smokeLevel * 0.8} spread={120} count={10} />
        <Oyen
          frame={f}
          expression={expression}
          y={y}
          squash={squash}
          lean={lean}
          lookX={f >= FAN && f < PANIC ? 0.8 : 0}
          lookY={f >= FAN && f < PANIC ? 0.3 : 0}
          armL={armL}
          armR={armR}
          armLenL={lenL}
          armLenR={lenR}
          rightItem={rightItem}
          tail={f >= SHOCK ? 35 * Math.sin(f * 1.4) : 20 * Math.sin(f / 2)}
          earDroop={f >= FAN ? 18 : -10}
          sweat={f >= FAN ? 1 : 0}
          blush={0.4}
          mouthOpen={f >= SHOCK && f < FAN ? 1.3 : 1}
          shake={shake}
        />
        {/* garis gerak kipas */}
        {fanning ? (
          <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                d={`M ${930 + i * 40} ${470 + i * 30} Q ${1010 + i * 40} ${600 + i * 30} ${930 + i * 40} ${730 + i * 30}`}
                stroke="white"
                strokeWidth={8}
                fill="none"
                strokeLinecap="round"
                opacity={(f + i) % 3 === 0 ? 0.9 : 0.35}
              />
            ))}
          </svg>
        ) : null}
        {throwT >= 0 && throwT < 20 ? (
          <svg
            width={300}
            height={300}
            style={{
              position: "absolute",
              left: 860 + throwT * 70,
              top: 520 - throwT * 55 + throwT * throwT * 1.2,
              transform: `rotate(${throwT * 47}deg)`,
              overflow: "visible",
            }}
          >
            <g transform="translate(150 80)">
              <KipasSate />
            </g>
          </svg>
        ) : null}
        <Smoke frame={f * 2} x={950} y={790} intensity={f >= HIT && f < HIT + 30 ? ip(f, [HIT, HIT + 30], [1, 0]) : 0} spread={260} dark={false} />
        <ComicText text="!" x={760} y={250} frame={f} start={SHOCK} end={FAN} fps={fps} size={150} fill="#ff5f57" rotate={8} />
        <ComicText
          text="NGUUUUNG!!"
          x={1450}
          y={300}
          frame={f}
          start={4}
          fps={fps}
          size={52 + heat * 44}
          rotate={10}
          fill="#ff8a3d"
          shake={heat * 7}
        />
        <ComicText text="KIPAS SATE!" x={1060} y={210} frame={f} start={FAN + 2} end={THROW} fps={fps} size={62} rotate={-6} fill="#e7c27d" />
        <Sparkle x={900} y={380} size={60} frame={f} start={THROW + 8} fps={fps} />
        <ComicText text="TING!" x={1010} y={300} frame={f} start={THROW + 8} end={SLAM} fps={fps} size={64} rotate={-12} fill="#a8e6ff" />
        <ComicText text="CESSS!" x={1010} y={640} frame={f} start={HIT} fps={fps} size={100} rotate={-6} fill="#ffffff" stroke={C.outline} shake={3} />
      </Camera>
      <Vignette amount={0.55} />
    </AbsoluteFill>
  );
};
