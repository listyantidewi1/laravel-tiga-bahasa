import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  ACCENTS,
  ACCENTS_DARK,
  CHART_BASELINE,
  CHART_HEIGHT,
  COLUMN_GAP,
  COLUMN_WIDTH,
  FONT_FAMILY,
  ROW_WIDTH,
} from "./theme";

const VALUES = [21, 2.4, 6];
const UNIT = "menit";

const MAX_BAR_HEIGHT = 280;
const BAR_WIDTH = 160;
const AXIS_FRAMES = 15;
const BAR_DELAY = 8;
const BAR_STAGGER = 6;
const GROW_FRAMES = 40;

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// Indonesian number format: decimal comma (2,4).
const formatValue = (value: number, decimals: number) =>
  value.toFixed(decimals).replace(".", ",");

// Frame 0 here is 6 s into the video.
export const BarChart: React.FC = () => {
  const frame = useCurrentFrame();
  const maxValue = Math.max(...VALUES);

  const axisProgress = interpolate(frame, [0, AXIS_FRAMES], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: CHART_BASELINE - CHART_HEIGHT,
          left: 0,
          right: 0,
          height: CHART_HEIGHT,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "relative",
            width: ROW_WIDTH,
            height: "100%",
            display: "flex",
            alignItems: "flex-end",
            gap: COLUMN_GAP,
          }}
        >
          {VALUES.map((value, i) => {
            const start = BAR_DELAY + i * BAR_STAGGER;
            const progress = interpolate(
              frame,
              [start, start + GROW_FRAMES],
              [0, 1],
              { ...clamp, easing: Easing.out(Easing.cubic) },
            );
            const decimals = Number.isInteger(value) ? 0 : 1;

            return (
              <div
                key={i}
                style={{
                  width: COLUMN_WIDTH,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-end",
                }}
              >
                <div
                  style={{
                    marginBottom: 14,
                    fontFamily: FONT_FAMILY,
                    color: "white",
                    whiteSpace: "nowrap",
                    fontVariantNumeric: "tabular-nums",
                    opacity: interpolate(progress, [0, 0.15], [0, 1], clamp),
                  }}
                >
                  <span style={{ fontSize: 46, fontWeight: 700 }}>
                    {formatValue(value * progress, decimals)}
                  </span>
                  <span
                    style={{
                      fontSize: 30,
                      fontWeight: 500,
                      color: "rgba(255, 255, 255, 0.75)",
                    }}
                  >
                    {" "}
                    {UNIT}
                  </span>
                </div>
                <div
                  style={{
                    width: BAR_WIDTH,
                    height: (value / maxValue) * MAX_BAR_HEIGHT * progress,
                    borderRadius: "14px 14px 0 0",
                    background: `linear-gradient(to top, ${ACCENTS_DARK[i]}, ${ACCENTS[i]})`,
                    boxShadow: `0 0 40px ${ACCENTS[i]}40`,
                  }}
                />
              </div>
            );
          })}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: -2,
              height: 4,
              borderRadius: 2,
              backgroundColor: "rgba(255, 255, 255, 0.55)",
              transform: `scaleX(${axisProgress})`,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
