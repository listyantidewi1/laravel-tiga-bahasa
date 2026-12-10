import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Scene1 } from "./Scene1";
import { Scene2 } from "./Scene2";
import { Scene3 } from "./Scene3";
import { Scene4 } from "./Scene4";

// "Bagaimana kalau laptopmu bisa ngoding sendiri?"
// 15 detik @ 30 fps = 450 frame, dibagi 4 adegan
export const WHATIF_FPS = 30;
export const WHATIF_DURATION = 15 * WHATIF_FPS;

export const WhatIf: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Sequence from={0} durationInFrames={90} name="1. Malam & judul">
      <Scene1 />
    </Sequence>
    <Sequence from={90} durationInFrames={120} name="2. Buatkan aplikasi!">
      <Scene2 />
    </Sequence>
    <Sequence from={210} durationInFrames={120} name="3. Kepanasan">
      <Scene3 />
    </Sequence>
    <Sequence from={330} durationInFrames={120} name="4. Kehabisan memori">
      <Scene4 />
    </Sequence>
  </AbsoluteFill>
);
