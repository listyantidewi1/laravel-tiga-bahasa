import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { CLAMP, COLORS, DURATION, FONT, T, springAt } from "./constants";
import { CloudBadge, CloudScene } from "./Cloud";
import { Laptop } from "./Laptop";
import { Scene30B } from "./Scene30B";
import { Scene4B } from "./Scene4B";

const Background: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse at 50% 40%, #13213f 0%, #0a1226 55%, #04070f 100%)",
    }}
  >
    <AbsoluteFill
      style={{
        backgroundImage:
          "linear-gradient(rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.06) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
      }}
    />
  </AbsoluteFill>
);

/** Adegan 1: judul muncul, lalu mengecil menjadi kepala layar. */
const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = springAt(frame, 0, { damping: 14 });
  const shrink = springAt(frame, T.scene2, { damping: 200 }, 18);
  const scale = interpolate(shrink, [0, 1], [1, 0.62]);
  const centerY = interpolate(shrink, [0, 1], [108, 52]);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: "100%",
        top: centerY - 45,
        height: 90,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
        fontSize: 66,
        fontWeight: 800,
        color: COLORS.text,
        letterSpacing: -0.5,
        whiteSpace: "nowrap",
        opacity: interpolate(enter, [0, 0.5], [0, 1], CLAMP),
        transform: `translateY(${(1 - enter) * -40}px) scale(${scale})`,
      }}
    >
      Kenapa model AI besar&nbsp;
      <span style={{ color: "#fbbf24" }}>tidak muat</span>
      &nbsp;di laptopku?
    </div>
  );
};

/** Teks penutup. Frame relatif terhadap T.closing. */
const Closing: React.FC = () => {
  const f = useCurrentFrame();
  const pop = springAt(f, 0, { damping: 13 });
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 200,
          background:
            "linear-gradient(180deg, rgba(4,7,15,0), rgba(4,7,15,0.92) 55%)",
          opacity: interpolate(pop, [0, 0.5], [0, 1], CLAMP),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          width: "100%",
          top: 918,
          textAlign: "center",
          fontFamily: FONT,
          fontSize: 58,
          fontWeight: 800,
          color: COLORS.text,
          opacity: interpolate(pop, [0, 0.5], [0, 1], CLAMP),
          transform: `translateY(${(1 - pop) * 50}px)`,
        }}
      >
        <span style={{ color: "#fbbf24" }}>Model besar?</span> Jalankan di
        cloud, atau pilih yang kecil.
      </div>
    </AbsoluteFill>
  );
};

/** Layar memudar ke gelap. Frame relatif terhadap T.fadeOut. */
const FadeToBlack: React.FC = () => {
  const f = useCurrentFrame();
  const len = DURATION - T.fadeOut - 1;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000",
        opacity: interpolate(f, [0, len], [0, 1], CLAMP),
      }}
    />
  );
};

export const Muat: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#04070f" }}>
      <Background />
      <Title />
      <Laptop />
      <Sequence from={T.scene4} name="4 · Awan cloud">
        <CloudScene />
      </Sequence>
      <Sequence
        from={T.scene2}
        durationInFrames={T.scene3 + 15 - T.scene2}
        name="2 · Model 4B (3,3 GB)"
      >
        <Scene4B />
      </Sequence>
      <Sequence from={T.scene3} name="3 · Model 30B (25 GB)">
        <Scene30B />
      </Sequence>
      <Sequence from={T.badge} name="4 · Lencana muat">
        <CloudBadge />
      </Sequence>
      <Sequence from={T.closing} name="4 · Teks penutup">
        <Closing />
      </Sequence>
      <Sequence from={T.fadeOut} name="Fade ke gelap">
        <FadeToBlack />
      </Sequence>
    </AbsoluteFill>
  );
};
