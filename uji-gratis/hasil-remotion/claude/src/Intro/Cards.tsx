import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  ACCENTS,
  CARD_HEIGHT,
  CARDS_TOP,
  COLUMN_GAP,
  COLUMN_WIDTH,
  FONT_FAMILY,
} from "./theme";

type IconProps = { color: string };

const iconProps = (color: string) =>
  ({
    width: 72,
    height: 72,
    viewBox: "0 0 64 64",
    fill: "none",
    stroke: color,
    strokeWidth: 4,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  }) as const;

const LaptopIcon: React.FC<IconProps> = ({ color }) => (
  <svg {...iconProps(color)}>
    <rect x={12} y={14} width={40} height={26} rx={3} />
    <path d="M6 46 H58 L54 52 H10 Z" />
  </svg>
);

const CloudIcon: React.FC<IconProps> = ({ color }) => (
  <svg {...iconProps(color)}>
    <path d="M20 46 H46 A10 10 0 0 0 46 26 A14 14 0 0 0 19 24 A11 11 0 0 0 20 46 Z" />
  </svg>
);

const CardIcon: React.FC<IconProps> = ({ color }) => (
  <svg {...iconProps(color)}>
    <rect x={8} y={16} width={48} height={32} rx={5} />
    <line x1={8} y1={26} x2={56} y2={26} strokeWidth={6} />
    <line x1={16} y1={39} x2={28} y2={39} />
  </svg>
);

const CARDS = [
  { label: "Lokal", Icon: LaptopIcon },
  { label: "Cloud", Icon: CloudIcon },
  { label: "Berbayar", Icon: CardIcon },
];

const STAGGER_FRAMES = 12;
const ENTER_OFFSET = 560;

// Frame 0 here is 3 s into the video.
export const Cards: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: CARDS_TOP,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: COLUMN_GAP,
        }}
      >
        {CARDS.map(({ label, Icon }, i) => {
          const progress = spring({
            frame: frame - i * STAGGER_FRAMES,
            fps,
            config: { damping: 14, stiffness: 110 },
          });
          const accent = ACCENTS[i];

          return (
            <div
              key={label}
              style={{
                position: "relative",
                width: COLUMN_WIDTH,
                height: CARD_HEIGHT,
                borderRadius: 28,
                overflow: "hidden",
                background:
                  "linear-gradient(160deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.05))",
                border: "2px solid rgba(255, 255, 255, 0.16)",
                boxShadow: "0 24px 60px rgba(0, 0, 0, 0.35)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                opacity: interpolate(progress, [0, 0.35], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                transform: `translateY(${interpolate(progress, [0, 1], [ENTER_OFFSET, 0])}px)`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 6,
                  backgroundColor: accent,
                }}
              />
              <Icon color={accent} />
              <div
                style={{
                  fontFamily: FONT_FAMILY,
                  fontSize: 54,
                  fontWeight: 700,
                  color: "white",
                  lineHeight: 1,
                }}
              >
                {label}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
