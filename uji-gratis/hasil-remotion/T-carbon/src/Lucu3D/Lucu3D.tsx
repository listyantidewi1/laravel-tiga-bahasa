import React, { useLayoutEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DeskEnvironment } from "./DeskEnvironment";
import { LaptopAndSmoke } from "./LaptopAndSmoke";
import { CuteRobot } from "./CuteRobot";
import { GiantSemicolon } from "./GiantSemicolon";
import { OverlayTexts } from "./OverlayTexts";

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((state) => state.camera);
  const advance = useThree((state) => state.advance);

  // Perhitungan posisi & arah pandang kamera dari useCurrentFrame()
  let camX = 0.68;
  let camY = 1.44;
  let camZ = 3.95;
  let lookX = -0.08;
  let lookY = 0.56;
  let lookZ = 0.2;

  if (frame < 90) {
    // Adegan 1: Dolly-in & orbit lembut dari kanan ke tengah
    const t = interpolate(frame, [0, 89], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.sin),
    });
    camX = interpolate(t, [0, 1], [0.72, 0.14]);
    camY = interpolate(t, [0, 1], [1.46, 1.3]);
    camZ = interpolate(t, [0, 1], [3.95, 3.5]);
    lookX = interpolate(t, [0, 1], [-0.1, -0.05]);
    lookY = interpolate(t, [0, 1], [0.58, 0.56]);
  } else if (frame < 165) {
    // Adegan 2: Mundur sedikit agar lompatan tinggi robot utuh + camera shake kaget
    const transition = interpolate(frame, [90, 98], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    const shakeFade = interpolate(frame, [90, 122], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const shakeX = Math.sin(frame * 2.8) * 0.045 * shakeFade;
    const shakeY = Math.cos(frame * 3.3) * 0.04 * shakeFade;

    camX = interpolate(transition, [0, 1], [0.14, 0.05]) + shakeX;
    camY = interpolate(transition, [0, 1], [1.3, 1.52]) + shakeY;
    camZ = interpolate(transition, [0, 1], [3.5, 4.18]);
    lookX = -0.02 + shakeX * 0.5;
    lookY = interpolate(transition, [0, 1], [0.56, 0.78]) + shakeY * 0.5;
  } else {
    // Adegan 3: Meluncur sinematik menyorot aksi tempel titik koma & joget kemenangan
    const t = interpolate(frame, [165, 192, 239], [0, 0.65, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    camX = interpolate(t, [0, 0.65, 1], [0.05, -0.18, 0.24]);
    camY = interpolate(t, [0, 0.65, 1], [1.52, 1.34, 1.38]);
    camZ = interpolate(t, [0, 0.65, 1], [4.18, 3.68, 3.88]);
    lookX = interpolate(t, [0, 0.65, 1], [-0.02, -0.12, -0.02]);
    lookY = interpolate(t, [0, 0.65, 1], [0.78, 0.56, 0.54]);
  }

  useLayoutEffect(() => {
    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
    camera.updateMatrixWorld();
    if (frame === 0) {
      advance(0);
    }
  }, [camera, advance, frame, camX, camY, camZ, lookX, lookY, lookZ]);

  return null;
};

export const Lucu3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const isError = frame >= 90 && frame < 185;
  const isSuccess = frame >= 185;

  // Warna pencahayaan atmosfer ruangan ikut bereaksi terhadap cerita
  const bgGradient = isSuccess
    ? "radial-gradient(circle at 50% 38%, #134e4a 0%, #0f172a 72%)"
    : isError
      ? "radial-gradient(circle at 50% 38%, #450a0a 0%, #0f172a 75%)"
      : "radial-gradient(circle at 50% 38%, #1e3a8a 0%, #0f172a 75%)";

  return (
    <AbsoluteFill style={{ background: bgGradient }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: 40, position: [0.72, 1.46, 3.95], near: 0.1, far: 50 }}
      >
        <CameraRig />

        {/* Pencahayaan 3D Berlapis (Key, Fill, Rim, Hemisphere) */}
        <ambientLight intensity={0.55} />
        <hemisphereLight
          args={[
            isSuccess ? "#bbf7d0" : isError ? "#fecaca" : "#bae6fd",
            "#1e293b",
            0.65,
          ]}
        />
        <directionalLight
          position={[3.2, 4.8, 3.6]}
          intensity={1.65}
          color="#fffbeb"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        {/* Rim light dari belakang-kiri agar siluet 3D robot & laptop tegas */}
        <directionalLight
          position={[-3.0, 2.8, -2.2]}
          intensity={0.9}
          color={isSuccess ? "#4ade80" : isError ? "#f87171" : "#38bdf8"}
        />

        {/* Panggung & Karakter */}
        <DeskEnvironment />
        <LaptopAndSmoke />
        <CuteRobot />
        <GiantSemicolon />
      </ThreeCanvas>

      {/* Overlay Teks HTML/CSS */}
      <OverlayTexts />
    </AbsoluteFill>
  );
};
