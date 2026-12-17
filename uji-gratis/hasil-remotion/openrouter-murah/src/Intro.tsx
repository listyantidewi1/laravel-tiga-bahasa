import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const TITLE = "Claude Code Gratis?";
const TITLE_START_FRAME = 15; // 0,5 detik
const LETTER_STAGGER = 3;

const CARDS = ["Lokal", "Cloud", "Berbayar"];
const CARDS_START_FRAME = 90; // 3 detik
const CARD_STAGGER = 8;

const BARS = [
  { label: "21", unit: "menit", value: 21, color: "#4f8ef7" },
  { label: "2,4", unit: "menit", value: 2.4, color: "#a06bff" },
  { label: "6", unit: "menit", value: 6, color: "#37d399" },
];
const CHART_START_FRAME = 180; // 6 detik
const BAR_STAGGER = 6;
const MAX_BAR_HEIGHT = 320;

const FADE_START_FRAME = 270; // 9 detik

const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Judul muncul huruf demi huruf
  const titleLetters = TITLE.split("").map((char, i) => {
    const delay = TITLE_START_FRAME + i * LETTER_STAGGER;
    const appear = spring({
      frame: frame - delay,
      fps,
      config: { damping: 200 },
    });
    return { char, appear };
  });
  const titleVisible = titleLetters.some((l) => l.appear > 0);

  // Kartu masuk dari bawah satu per satu
  const cards = CARDS.map((label, i) => {
    const delay = CARDS_START_FRAME + i * CARD_STAGGER;
    const progress = spring({
      frame: frame - delay,
      fps,
      config: { damping: 14, stiffness: 120 },
    });
    const translateY = interpolate(progress, [0, 1], [400, 0]);
    return { label, progress, translateY };
  });

  // Grafik batang tumbuh dari bawah
  const bars = BARS.map((bar, i) => {
    const delay = CHART_START_FRAME + i * BAR_STAGGER;
    const progress = spring({
      frame: frame - delay,
      fps,
      config: { damping: 200 },
    });
    const barHeight = interpolate(progress, [0, 1], [0, MAX_BAR_HEIGHT]);
    const opacity = interpolate(progress, [0, 0.3], [0, 1]);
    return { ...bar, barHeight, opacity, progress };
  });

  // Memudar sampai gelap mulai detik 9
  const fade = interpolate(
    frame,
    [FADE_START_FRAME, FADE_START_FRAME + fps],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(135deg, #0a1633 0%, #14204d 45%, #2b1655 100%)",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Judul di tengah atas */}
      {titleVisible ? (
        <div
          style={{
            position: "absolute",
            top: 140,
            width: "100%",
            display: "flex",
            justifyContent: "center",
          }}
        >
          {titleLetters.map((letter, i) => (
            <span
              key={i}
              style={{
                color: "#ffffff",
                fontSize: 110,
                fontWeight: 800,
                fontFamily: "sans-serif",
                opacity: letter.appear,
                transform: `translateY(${interpolate(
                  letter.appear,
                  [0, 1],
                  [30, 0],
                )}px)`,
                display: "inline-block",
              }}
            >
              {letter.char === " " ? " " : letter.char}
            </span>
          ))}
        </div>
      ) : null}

      {/* Tiga kartu berjajar di tengah layar */}
      <div
        style={{
          position: "absolute",
          top: 420,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          gap: 60,
        }}
      >
        {cards.map((card) => (
          <div
            key={card.label}
            style={{
              opacity: card.progress,
              transform: `translateY(${card.translateY}px)`,
              width: 300,
              height: 180,
              borderRadius: 24,
              background: "rgba(255, 255, 255, 0.08)",
              border: "2px solid rgba(255, 255, 255, 0.25)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              color: "#ffffff",
              fontSize: 52,
              fontWeight: 700,
              fontFamily: "sans-serif",
            }}
          >
            {card.label}
          </div>
        ))}
      </div>

      {/* Grafik batang sederhana */}
      <div
        style={{
          position: "absolute",
          bottom: 90,
          display: "flex",
          alignItems: "flex-end",
          gap: 90,
          height: MAX_BAR_HEIGHT + 120,
        }}
      >
        {bars.map((bar) => (
          <div
            key={bar.label}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-end",
              height: "100%",
              opacity: bar.opacity,
            }}
          >
            <div
              style={{
                color: "#ffffff",
                fontSize: 40,
                fontWeight: 700,
                fontFamily: "sans-serif",
                marginBottom: 6,
                whiteSpace: "nowrap",
              }}
            >
              {bar.label} {bar.unit}
            </div>
            <div
              style={{
                width: 140,
                height: bar.barHeight,
                borderRadius: 12,
                background: `linear-gradient(180deg, ${bar.color} 0%, ${bar.color}99 100%)`,
              }}
            />
          </div>
        ))}
      </div>

      {/* Lapisan memudar sampai layar gelap */}
      <AbsoluteFill style={{ backgroundColor: "#000000", opacity: fade }} />
    </AbsoluteFill>
  );
};

export default Intro;
