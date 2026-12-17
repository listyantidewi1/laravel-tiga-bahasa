import React from "react";
import { AbsoluteFill, Easing, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Burst, ComicText, Confetti } from "./Effects";
import { ip, jitter } from "./helpers";
import { Laptop } from "./Laptop";
import { Oyen } from "./Oyen";
import { CODE, countChars, PromptScreen } from "./Screens";
import { Camera, Desk, Glow, Room, Vignette } from "./Stage";

const TOTAL_CODE = countChars(CODE);

export const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const TYPE_END = 36;
  const ENTER = 43; // tuts Enter dihantam
  const RELAX = 46;
  const DONE = 96;
  const JUMP = 100;

  // --- layar ---
  const typed = Math.floor(ip(f, [6, TYPE_END - 2], [0, 17]));
  const codeChars = Math.floor(ip(f, [RELAX + 4, DONE - 4], [0, TOTAL_CODE]));
  const progress = ip(f, [RELAX + 4, DONE - 4], [0, 1]);
  const doneS = f >= DONE ? spring({ frame: f - DONE, fps, config: { damping: 8, stiffness: 170 } }) : 0;
  const flash = ip(f, [ENTER, ENTER + 6], [0.9, 0]) * (f >= ENTER ? 1 : 0);

  // --- pose Oyen ---
  let armL = -69;
  let armR = -52;
  let lenL = 318;
  let lenR = 184;
  let squash = 1 + 0.02 * Math.sin(f / 3);
  let y = 0;
  let lean = 0;
  let behind = false;
  let expression: "determined" | "smug" | "happy" = "determined";

  if (f < TYPE_END) {
    // mengetik secepat kilat dengan dua kaki depan bergantian
    const peck = f >= 6 && f % 4 < 2;
    const peck2 = f >= 6 && f % 4 >= 2;
    armR += peck ? -12 : 0;
    lenR += peck ? -18 : 0;
    armL += peck2 ? -5 : 0;
    lenL += peck2 ? -30 : 0;
  } else if (f < RELAX) {
    // ancang-ancang lalu menghantam Enter
    const up = ip(f, [TYPE_END, 40], [0, 1], Easing.out(Easing.quad));
    const down = ip(f, [40, ENTER], [0, 1], Easing.in(Easing.cubic));
    armR = -52 - 100 * up + 100 * down;
    lenR = 184 - 20 * up + 26 * down;
    armL = -69 + 40 * up;
    lenL = 318 - 150 * up;
    squash = f < ENTER ? 1 + 0.1 * up : 1;
  }
  if (f >= ENTER) {
    const imp = spring({ frame: f - ENTER, fps, config: { damping: 7, stiffness: 260 } });
    squash = 1 - 0.14 * (1 - imp);
  }
  if (f >= RELAX) {
    // bersantai: bersandar, tangan di belakang kepala
    const r = spring({ frame: f - RELAX, fps, config: { damping: 11, stiffness: 120 } });
    behind = true;
    expression = "smug";
    lean = -7 * r;
    armL = ip(r, [0, 1], [-69, -168]);
    lenL = ip(r, [0, 1], [318, 210]);
    armR = ip(r, [0, 1], [-52, -192]);
    lenR = ip(r, [0, 1], [190, 210]);
    squash = 1 + 0.02 * Math.sin(f / 8);
  }
  if (f >= DONE) {
    // bersorak & melompat!
    expression = "happy";
    behind = false;
    const t = f - JUMP;
    const air = t >= 0 && t <= 14 ? Math.sin((t / 14) * Math.PI) : 0;
    y = -170 * air;
    lean = ip(f, [DONE, JUMP], [-7, 0]);
    const wave = Math.sin(f * 0.9) * 18;
    armL = -210 + wave;
    armR = 210 - wave;
    lenL = 175;
    lenR = 175;
    if (f < JUMP) squash = ip(f, [DONE, JUMP], [1, 0.82]);
    else if (t <= 14) squash = 1 + 0.2 * air;
    else squash = 1 - 0.16 * (1 - spring({ frame: t - 14, fps, config: { damping: 6, stiffness: 240 } }));
  }

  const sunglasses =
    f < RELAX + 4 ? 0 : f < DONE ? spring({ frame: f - RELAX - 4, fps, config: { damping: 10 } }) : ip(f, [DONE, DONE + 8], [1, 0]);

  const camShake = f >= ENTER && f < ENTER + 8 ? jitter(f, "cam2", 10) : { x: 0, y: 0 };

  return (
    <AbsoluteFill>
      <Camera zoom={ip(f, [0, 90], [1, 1.04])} fx={900} fy={600} shakeX={camShake.x} shakeY={camShake.y}>
        <Room frame={f + 90} />
        <Burst frame={f} x={620} y={460} opacity={ip(f, [DONE, DONE + 4], [0, 0.35])} />
        <Glow color="#58e6a0" strength={0.35 + progress * 0.2} />
        <Desk frame={f + 90} />
        <Laptop frame={f}>
          <PromptScreen typed={typed} codeChars={codeChars} progress={progress} done={doneS} flash={flash} />
        </Laptop>
        <Oyen
          frame={f}
          expression={expression}
          y={y}
          squash={squash}
          lean={lean}
          headTilt={f >= RELAX && f < DONE ? -4 : 0}
          lookX={f < RELAX ? 0.75 : 0.3}
          lookY={f < RELAX ? 0.45 : 0}
          armL={armL}
          armR={armR}
          armLenL={lenL}
          armLenR={lenR}
          armsBehindHead={behind}
          tail={Math.sin(f / (f >= DONE ? 2 : 6)) * (f >= DONE ? 30 : 12)}
          sunglasses={sunglasses}
          blush={f >= DONE ? 0.9 : 0.55}
          mouthOpen={f >= DONE ? 1.1 + 0.15 * Math.sin(f) : 1}
        />
        <ComicText text="ENTER!" x={980} y={700} frame={f} start={ENTER} end={RELAX + 8} fps={fps} size={70} rotate={-10} fill="#ffffff" />
        <ComicText text="santai dulu~" x={600} y={200} frame={f} start={RELAX + 10} end={DONE - 1} fps={fps} size={52} rotate={-6} fill="#8be9fd" />
        <Confetti frame={f} start={JUMP} x={640} y={420} />
        <ComicText text="YEAAAY!" x={1080} y={300} frame={f} start={JUMP} fps={fps} size={110} rotate={-8} fill="#ffd166" shake={2} />
      </Camera>
      <Vignette amount={0.6} />
    </AbsoluteFill>
  );
};
