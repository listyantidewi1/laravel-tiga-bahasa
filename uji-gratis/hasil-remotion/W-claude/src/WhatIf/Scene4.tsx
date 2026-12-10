import React from "react";
import { AbsoluteFill, Easing, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ComicText, Cricket, Lightbulb, Smoke } from "./Effects";
import { C, FONT_COMIC, FONT_TITLE, ip } from "./helpers";
import { LID, Laptop, SCREEN_CENTER } from "./Laptop";
import { Expression, Oyen } from "./Oyen";
import { ErrorScreen, SearchScreen } from "./Screens";
import { Camera, Desk, Glow, Room, Vignette } from "./Stage";

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const FACE_CUT = 22; // close-up wajah datar Oyen
  const IDEA = 48; // muncul ide "jenius"
  const PROUD = 76; // pasang kacamata lagi, merasa menang
  const FREEZE = 86; // freeze frame + "Bersambung..."
  const FADE = 100;

  const f = Math.min(frame, FREEZE);

  // --- kamera ---
  let zoom = 1 + 0.45 * spring({ frame: f, fps, config: { damping: 12, stiffness: 140 } });
  let fx = SCREEN_CENTER.x;
  let fy = SCREEN_CENTER.y;
  if (f >= FACE_CUT) {
    zoom = ip(f, [FACE_CUT, IDEA], [1.75, 1.85]);
    fx = 620;
    fy = 470;
  }
  if (f >= IDEA) {
    zoom = 1.75 - 0.67 * spring({ frame: f - IDEA, fps, config: { damping: 14, stiffness: 120 } });
    fx = 880;
    fy = 540;
  }
  if (f >= PROUD) zoom = ip(f, [PROUD, FREEZE], [1.08, 1.16], Easing.out(Easing.quad));

  // --- pose Oyen ---
  let expression: Expression = f < 4 ? "panic" : "shock";
  let armL = 150;
  let armR = -150;
  let lenL = 170;
  let lenR = 170;
  let squash = 1;
  let y = 0;
  let lid: number | undefined;
  let earDroop = -5;
  let lookX = 0.8;
  let lookY = 0.3;
  let sunglasses = 0;

  if (f >= 4) {
    const s = spring({ frame: f - 4, fps, config: { damping: 6, stiffness: 220 } });
    squash = 1 + 0.25 * (1 - s);
    armL = ip(s, [0, 1], [150, 95]);
    armR = ip(s, [0, 1], [-150, -95]);
  }
  if (f >= FACE_CUT) {
    // ...hening. Muka datar.
    expression = "deadpan";
    armL = 10;
    armR = -10;
    lenL = 150;
    lenR = 150;
    squash = 0.97;
    earDroop = 28;
    lookX = 0;
    lookY = 0.35;
    lid = f >= 38 && f < 41 ? 1 : undefined;
  }
  if (f >= IDEA) {
    const s = spring({ frame: f - IDEA, fps, config: { damping: 6, stiffness: 240 } });
    expression = "determined";
    squash = 1 + 0.18 * (1 - s);
    y = -40 * (1 - s);
    earDroop = -12;
    lookX = 0.75;
    lookY = 0.45;
    // mengetik secepat kilat
    const typing = f >= 52;
    armR = -52 + (typing && f % 4 < 2 ? -12 : 0);
    lenR = 184 + (typing && f % 4 < 2 ? -18 : 0);
    armL = -69 + (typing && f % 4 >= 2 ? -5 : 0);
    lenL = 318 + (typing && f % 4 >= 2 ? -30 : 0);
  }
  if (f >= PROUD) {
    // "Masalah beres." Pasang kacamata, kaki depan diangkat bangga
    const s = spring({ frame: f - PROUD, fps, config: { damping: 9 } });
    expression = "smug";
    sunglasses = s;
    lookX = 0;
    lookY = 0;
    armR = ip(s, [0, 1], [-52, -165]);
    lenR = 170;
    armL = -19;
    lenL = 136;
    squash = 1 + 0.06 * (1 - s);
  }

  const typed = Math.floor(ip(f, [54, 72], [0, 24]));
  const dl = ip(f, [73, 78], [0, 1]);

  // --- overlay penutup ---
  const sepia = ip(frame, [FREEZE, FREEZE + 4], [0, 0.85]);
  const arrow = spring({ frame: frame - FREEZE - 2, fps, config: { damping: 13, stiffness: 120 } });
  const black = ip(frame, [FADE, 118], [0, 1], Easing.in(Easing.quad));
  const flashFreeze = ip(frame, [FREEZE, FREEZE + 5], [0.7, 0]) * (frame >= FREEZE ? 1 : 0);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `sepia(${sepia}) saturate(${1 - sepia * 0.3})` }}>
        <Camera zoom={zoom} fx={fx} fy={fy}>
          <Room frame={f + 330} clockMin={52} />
          <Glow color={f < IDEA ? "#4a6bff" : "#d8e2ff"} strength={0.4} />
          <Desk frame={f + 330} />
          <Laptop frame={f} heat={ip(f, [0, 40], [0.5, 0.15])}>
            {f < IDEA ? (
              <ErrorScreen pop={spring({ frame: f, fps, config: { damping: 9, stiffness: 200 } })} />
            ) : (
              <SearchScreen typed={typed} dl={dl} frame={f} />
            )}
          </Laptop>
          <Smoke frame={f + 20} x={LID.x + LID.w / 2} y={LID.y - 10} intensity={ip(f, [0, 30], [0.6, 0])} spread={200} />
          <Oyen
            frame={f}
            expression={expression}
            y={y}
            squash={squash}
            lid={lid}
            lookX={lookX}
            lookY={lookY}
            armL={armL}
            armR={armR}
            armLenL={lenL}
            armLenR={lenR}
            earDroop={earDroop}
            tail={f >= FACE_CUT && f < IDEA ? 0 : Math.sin(f / 4) * 18}
            sunglasses={sunglasses}
            sweat={f < FACE_CUT ? 1 : 0}
            blush={f >= PROUD ? 0.9 : 0.5}
          />
          <Lightbulb x={630} y={170} frame={f} start={IDEA} fps={fps} />
          <ComicText text="TRING!" x={830} y={150} frame={f} start={IDEA + 2} end={IDEA + 22} fps={fps} size={64} fill="#fff27a" rotate={12} />
          <ComicText text="beres~" x={360} y={300} frame={f} start={PROUD + 4} fps={fps} size={58} fill="#8be9fd" rotate={-10} />
        </Camera>
        {/* hening canggung: krik... krik... */}
        {f >= FACE_CUT + 4 && f < IDEA ? (
          <>
            <Cricket x={1640} y={930} frame={f} />
            <ComicText
              text="krik... krik..."
              x={1380}
              y={970}
              frame={f}
              start={FACE_CUT + 4}
              fps={fps}
              size={56}
              rotate={-5}
              fill="#c9f5a8"
              font={FONT_COMIC}
            />
          </>
        ) : null}
        <Vignette amount={f >= FACE_CUT && f < IDEA ? 0.85 : 0.5} />
      </AbsoluteFill>

      <AbsoluteFill style={{ background: "white", opacity: flashFreeze }} />

      {/* label panah "Bersambung..." ala kartun lawas */}
      {frame >= FREEZE + 2 ? (
        <div
          style={{
            position: "absolute",
            left: 70,
            top: 860,
            width: 800,
            height: 140,
            transform: `translateX(${(1 - arrow) * -900}px)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: C.outline,
              clipPath: "polygon(0 0, 84% 0, 100% 50%, 84% 100%, 0 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 9,
              background: "linear-gradient(180deg, #ffe08a, #f2a93b)",
              clipPath: "polygon(0 0, 84% 0, 100% 50%, 84% 100%, 0 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 0,
              height: 140,
              lineHeight: "140px",
              fontFamily: FONT_TITLE,
              fontSize: 72,
              color: C.outline,
              fontStyle: "italic",
              whiteSpace: "nowrap",
            }}
          >
            Bersambung...
          </div>
        </div>
      ) : null}

      <AbsoluteFill style={{ background: "black", opacity: black }} />
    </AbsoluteFill>
  );
};
