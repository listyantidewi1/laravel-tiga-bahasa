import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT_FAMILY, TITLE_TOP } from "./theme";

const TITLE = "Claude Code Gratis?";
const FRAMES_PER_CHAR = 2.5;
const CHAR_FADE_FRAMES = 3;

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// Zero-width so the cursor never shifts the centered title.
const Cursor: React.FC<{ opacity: number }> = ({ opacity }) => (
  <span
    style={{
      position: "relative",
      display: "inline-block",
      width: 0,
      height: "0.8em",
      verticalAlign: "-0.05em",
    }}
  >
    <span
      style={{
        position: "absolute",
        left: 8,
        top: 0,
        bottom: 0,
        width: 8,
        borderRadius: 4,
        backgroundColor: "white",
        opacity,
      }}
    />
  </span>
);

// Typewriter title. Frame 0 here is 0.5 s into the video.
export const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chars = [...TITLE];
  const typingEnd = chars.length * FRAMES_PER_CHAR;
  const visibleCount = Math.min(
    chars.length,
    Math.floor(frame / FRAMES_PER_CHAR) + 1,
  );

  // Solid while typing, then blinks, then fades out just before the cards
  // arrive (3 s in the video = 2.5 s local).
  const blinkOn = Math.floor((frame - typingEnd) / (fps * 0.5)) % 2 === 0;
  const cursorOpacity =
    (frame < typingEnd || blinkOn ? 1 : 0) *
    interpolate(frame, [fps * 2.2, fps * 2.5], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: TITLE_TOP }}>
      <h1
        style={{
          margin: 0,
          fontFamily: FONT_FAMILY,
          fontSize: 112,
          fontWeight: 800,
          lineHeight: 1.15,
          letterSpacing: -1,
          color: "white",
          whiteSpace: "pre",
          textShadow: "0 6px 30px rgba(0, 0, 0, 0.45)",
        }}
      >
        {chars.map((char, i) => (
          <React.Fragment key={i}>
            <span
              style={{
                opacity: interpolate(
                  frame,
                  [i * FRAMES_PER_CHAR, i * FRAMES_PER_CHAR + CHAR_FADE_FRAMES],
                  [0, 1],
                  clamp,
                ),
              }}
            >
              {char}
            </span>
            {i === visibleCount - 1 ? <Cursor opacity={cursorOpacity} /> : null}
          </React.Fragment>
        ))}
      </h1>
    </AbsoluteFill>
  );
};
