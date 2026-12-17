import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BarChart } from "./BarChart";
import { Cards } from "./Cards";
import { BACKGROUND } from "./theme";
import { Title } from "./Title";

export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // From 9 s everything fades out and the screen ends fully black.
  const fadeRange = [9 * fps, durationInFrames - 1];
  const clamp = {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  } as const;
  const contentOpacity = interpolate(frame, fadeRange, [1, 0], clamp);
  const darkness = interpolate(frame, fadeRange, [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: BACKGROUND }}>
      <AbsoluteFill style={{ opacity: contentOpacity }}>
        <Sequence from={Math.round(0.5 * fps)} name="Judul">
          <Title />
        </Sequence>
        <Sequence from={3 * fps} name="Kartu">
          <Cards />
        </Sequence>
        <Sequence from={6 * fps} name="Grafik batang">
          <BarChart />
        </Sequence>
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "black", opacity: darkness }} />
    </AbsoluteFill>
  );
};
