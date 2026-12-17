import React from "react";
import { AbsoluteFill, Easing, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ComicText, Zzz } from "./Effects";
import { C, FONT_TITLE, ip } from "./helpers";
import { Laptop } from "./Laptop";
import { Oyen } from "./Oyen";
import { EditorScreen } from "./Screens";
import { Camera, Desk, Glow, Room, Vignette } from "./Stage";

// Kata judul yang muncul satu per satu dengan efek pegas
const Word: React.FC<{ text: string; delay: number; color: string; size: number; rot: number }> = ({ text, delay, color, size, rot }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 8, stiffness: 140 } });
  const y = ip(s, [0, 1], [-60, 0]);
  const common: React.CSSProperties = { fontFamily: FONT_TITLE, fontSize: size, lineHeight: 1, whiteSpace: "nowrap" };
  return (
    <span
      style={{
        display: "inline-block",
        position: "relative",
        margin: "0 14px",
        transform: `translateY(${y}px) scale(${s}) rotate(${rot}deg)`,
        opacity: frame >= delay ? 1 : 0,
      }}
    >
      <span style={{ ...common, position: "absolute", left: 6, top: 9, color: "#120a2e", WebkitTextStroke: `16px #120a2e` }}>{text}</span>
      <span style={{ ...common, position: "absolute", left: 0, top: 0, color: C.outline, WebkitTextStroke: `16px ${C.outline}` }}>{text}</span>
      <span style={{ ...common, position: "relative", color }}>{text}</span>
    </span>
  );
};

const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const wobble = Math.sin(frame / 6) * 1.5;
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 26 }}>
      <div style={{ transform: `rotate(${wobble * 0.5}deg)`, textAlign: "center" }}>
        <div>
          <Word text="Bagaimana kalau..." delay={6} color="#8be9fd" size={46} rot={-3} />
        </div>
        <div style={{ marginTop: 14 }}>
          <Word text="laptopmu" delay={14} color="#ffffff" size={84} rot={-4} />
          <Word text="bisa" delay={19} color="#ffffff" size={84} rot={3} />
        </div>
        <div style={{ marginTop: 10 }}>
          <Word text="ngoding" delay={24} color="#ffd166" size={92} rot={-2} />
          <Word text="sendiri?" delay={29} color="#ff9f43" size={92} rot={4} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const POP = 72; // gelembung pecah, Oyen terbangun kaget
  const awake = f >= POP;

  // kepala terangguk-angguk karena ngantuk
  let droop = ip(f, [0, 40], [0.15, 1], Easing.in(Easing.quad));
  if (f >= 40) {
    const snap = spring({ frame: f - 40, fps, config: { damping: 7, stiffness: 220 } });
    droop = (1 - snap) * 1 + ip(f, [48, 70], [0, 1], Easing.in(Easing.quad));
  }
  if (awake) droop = 0;

  const jolt = spring({ frame: f - POP, fps, config: { damping: 6, stiffness: 220 } });
  const squash = awake ? 1 + 0.28 * (1 - jolt) : 1 + 0.015 * Math.sin(f / 9);
  const jumpY = awake ? -70 * (1 - jolt) : 0;

  const bubble = awake ? 0 : f > 52 ? ip(f, [52, POP], [0.5, 1.35]) : Math.max(0, droop - 0.4) * (0.8 + 0.25 * Math.sin(f / 3.5));

  return (
    <AbsoluteFill>
      <Camera zoom={ip(f, [0, 90], [1, 1.07])} fx={880} fy={560}>
        <Room frame={f} />
        <Glow color="#6f8cff" strength={0.45} />
        <Desk frame={f} />
        <Laptop frame={f}>
          <EditorScreen frame={f} />
        </Laptop>
        <Oyen
          frame={f}
          expression={awake ? "shock" : "sleepy"}
          y={jumpY}
          squash={squash}
          headTilt={droop * 16}
          headBob={droop * 34}
          lid={awake ? 0 : Math.min(1, 0.6 + droop * 0.45)}
          lookX={awake ? 0 : 0.6}
          lookY={awake ? 0 : 0.4}
          armR={awake ? -150 : -49 + droop * 6}
          armLenR={awake ? 160 : 183}
          armL={awake ? 150 : -19}
          armLenL={awake ? 160 : 136}
          tail={awake ? 25 * Math.sin(f * 1.3) : Math.sin(f / 15) * 8}
          earDroop={awake ? -10 : droop * 16}
          bubble={bubble}
          mouthOpen={awake ? 1.2 : 0.7 + 0.3 * Math.sin(f / 9)}
          shake={awake ? ip(f, [POP, POP + 15], [6, 0]) : 0}
        />
        {!awake ? <Zzz frame={f} x={800} y={450} opacity={ip(f, [0, 10], [0, 1])} /> : null}
        <ComicText text="POP!" x={850} y={600} frame={f} start={POP} fps={fps} size={70} fill="#8be9fd" rotate={-12} />
        <ComicText text="!!" x={880} y={400} frame={f} start={POP + 3} fps={fps} size={110} fill="#ff5f57" rotate={10} shake={3} />
      </Camera>
      <Vignette amount={0.75} />
      <Title />
    </AbsoluteFill>
  );
};
