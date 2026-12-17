import React from "react";
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  HINGE_LOCAL_POS,
  LAPTOP_POS,
  LAPTOP_ROT_Y,
  SCREEN_TILT_X,
} from "./sceneLayout";

const KEY_ROWS = 4;
const KEY_COLS = 8;

const CODE_LINES = [
  { y: 0.64, fullWidth: 0.58, color: "#38bdf8", startFrame: 2 },
  { y: 0.54, fullWidth: 0.76, color: "#c084fc", startFrame: 14 },
  { y: 0.44, fullWidth: 0.66, color: "#fbbf24", startFrame: 28 },
  { y: 0.34, fullWidth: 0.72, color: "#f472b6", startFrame: 44 },
  { y: 0.24, fullWidth: 0.52, color: "#34d399", startFrame: 60 },
  { y: 0.14, fullWidth: 0.64, color: "#60a5fa", startFrame: 74 },
];

const SMOKE_PUFFS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  delay: (i % 9) * 8 + Math.floor(i / 9) * 4,
  cycle: 42,
  offsetX: (random(`sx-${i}`) - 0.5) * 0.65,
  offsetZ: (random(`sz-${i}`) - 0.3) * 0.42,
  driftX: (random(`dx-${i}`) - 0.5) * 0.45,
  driftZ: (random(`dz-${i}`) - 0.5) * 0.3,
  baseRadius: 0.08 + random(`sr-${i}`) * 0.075,
  shade: i % 3 === 0 ? "#94a3b8" : i % 3 === 1 ? "#cbd5e1" : "#64748b",
}));

export const LaptopAndSmoke: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isError = frame >= 90 && frame < 185;
  const isSuccess = frame >= 185;

  // Getaran laptop saat error
  const errorShakeIntensity =
    frame >= 90 && frame < 168
      ? interpolate(frame, [90, 105, 155, 168], [1, 0.85, 0.45, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const shakeX = Math.sin(frame * 2.7) * 0.022 * errorShakeIntensity;
  const shakeZ = Math.cos(frame * 3.1) * 0.018 * errorShakeIntensity;
  const shakeRotZ = Math.sin(frame * 2.9) * 0.03 * errorShakeIntensity;

  // Efek pop layar saat titik koma ditempel (frame 185)
  const successPop =
    frame >= 185
      ? spring({
          frame: frame - 185,
          fps,
          config: { damping: 10, stiffness: 180, mass: 0.6 },
        })
      : 0;

  const screenTiltDynamic =
    SCREEN_TILT_X +
    (isError ? Math.sin(frame * 2.2) * 0.035 * errorShakeIntensity : 0) +
    (isSuccess ? interpolate(successPop, [0, 0.5, 1], [0, 0.06, 0]) : 0);

  // Warna layar laptop
  const errorPulse = 0.5 + 0.5 * Math.sin(frame * 0.85);
  const screenColor = isSuccess
    ? "#16a34a"
    : isError
      ? errorPulse > 0.5
        ? "#dc2626"
        : "#b91c1c"
      : "#0c2d48";

  const screenEmissive = isSuccess
    ? "#15803d"
    : isError
      ? "#b91c1c"
      : "#0369a1";

  const screenEmissiveIntensity = isSuccess
    ? 0.55
    : isError
      ? 0.55 + errorPulse * 0.25
      : 0.4;

  // Cincin gelombang kejut hijau saat sukses di frame 185
  const ringProgress = interpolate(frame, [185, 204], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ringScale = interpolate(ringProgress, [0, 1], [0.2, 1.35]);
  const ringOpacity = interpolate(ringProgress, [0, 0.2, 1], [0, 0.85, 0]);

  return (
    <group
      position={[LAPTOP_POS[0] + shakeX, LAPTOP_POS[1], LAPTOP_POS[2] + shakeZ]}
      rotation={[0, LAPTOP_ROT_Y, shakeRotZ]}
    >
      {/* BASE KEYBOARD LAPTOP */}
      <mesh position={[0, 0.028, 0.16]} castShadow receiveShadow>
        <boxGeometry args={[1.16, 0.055, 0.78]} />
        <meshStandardMaterial color="#64748b" roughness={0.32} metalness={0.55} />
      </mesh>

      {/* Cekungan hitam area keyboard */}
      <mesh position={[0, 0.057, 0.1]} receiveShadow>
        <boxGeometry args={[1.02, 0.006, 0.44]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>

      {/* Tombol-tombol Keyboard Mekanikal */}
      {Array.from({ length: KEY_ROWS }).map((_, r) =>
        Array.from({ length: KEY_COLS }).map((__, c) => {
          const kx = -0.42 + c * 0.12;
          const kz = -0.06 + r * 0.105;
          const keyIndex = r * KEY_COLS + c;
          const isPressed =
            frame < 90 && Math.sin(frame * 1.45 + keyIndex * 1.9) > 0.75;
          const ky = isPressed ? 0.058 : 0.068;
          const isAccentKey =
            (r === 0 && c === 0) || (r === 3 && (c === 3 || c === 4));

          return (
            <mesh key={`${r}-${c}`} position={[kx, ky, kz]} castShadow>
              <boxGeometry args={[0.095, 0.02, 0.08]} />
              <meshStandardMaterial
                color={
                  isError
                    ? "#f87171"
                    : isAccentKey
                      ? "#38bdf8"
                      : "#e2e8f0"
                }
                roughness={0.4}
              />
            </mesh>
          );
        }),
      )}

      {/* Trackpad di bagian depan */}
      <mesh position={[0, 0.058, 0.42]}>
        <boxGeometry args={[0.34, 0.005, 0.15]} />
        <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.4} />
      </mesh>

      {/* ENGSEL SILINDER LAPTOP */}
      <mesh
        position={HINGE_LOCAL_POS}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.032, 0.032, 0.92, 16]} />
        <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.6} />
      </mesh>

      {/* GRUP LAYAR LAPTOP */}
      <group position={HINGE_LOCAL_POS} rotation={[screenTiltDynamic, 0, 0]}>
        {/* Casing Belakang & Bezel Layar */}
        <mesh position={[0, 0.42, -0.012]} castShadow receiveShadow>
          <boxGeometry args={[1.16, 0.82, 0.042]} />
          <meshStandardMaterial
            color="#475569"
            roughness={0.35}
            metalness={0.55}
          />
        </mesh>

        {/* Bingkai Bezel Dalam Gelap */}
        <mesh position={[0, 0.42, 0.01]}>
          <boxGeometry args={[1.1, 0.76, 0.006]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} />
        </mesh>

        {/* Panel Kaca Layar Utama (Bercahaya Biru -> Merah -> Hijau) */}
        <mesh position={[0, 0.42, 0.015]}>
          <planeGeometry args={[1.02, 0.68]} />
          <meshStandardMaterial
            color={screenColor}
            emissive={screenEmissive}
            emissiveIntensity={screenEmissiveIntensity}
            roughness={0.85}
          />
        </mesh>

        {/* Cahaya pantulan layar ke wajah robot & meja */}
        <pointLight
          position={[0.15, 0.42, 0.62]}
          intensity={isSuccess ? 1.35 : isError ? 1.6 : 1.0}
          distance={3.2}
          color={isSuccess ? "#4ade80" : isError ? "#ef4444" : "#38bdf8"}
        />

        {/* ISI LAYAR: ADEGAN 1 (Baris-baris kode warna-warni muncul bertahap) */}
        {!isError &&
          CODE_LINES.map((line, i) => {
            const typedProgress = isSuccess
              ? 1
              : interpolate(
                  frame,
                  [line.startFrame, line.startFrame + 14],
                  [0.05, 1],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
                );
            const visible = frame >= line.startFrame || isSuccess;
            if (!visible) return null;

            const currentWidth = line.fullWidth * typedProgress;
            const leftEdge = -0.44;
            return (
              <mesh
                key={i}
                position={[leftEdge + currentWidth / 2, line.y, 0.019]}
              >
                <boxGeometry args={[currentWidth, 0.04, 0.004]} />
                <meshStandardMaterial
                  color={isSuccess ? "#4ade80" : line.color}
                  emissive={isSuccess ? "#22c55e" : line.color}
                  emissiveIntensity={isSuccess ? 0.25 : 0.65}
                  roughness={0.7}
                  transparent={isSuccess}
                  opacity={isSuccess ? 0.5 : 1}
                />
              </mesh>
            );
          })}

        {/* ISI LAYAR: ADEGAN 2 (Tanda Seru Error 3D & Baris Merah Rusak) */}
        {isError && (
          <group position={[0, 0.42, 0.024]}>
            {/* Lingkaran peringatan putih-kuning di tengah layar */}
            <mesh>
              <ringGeometry args={[0.19, 0.24, 32]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#facc15"
                emissiveIntensity={0.9}
              />
            </mesh>
            {/* Batang tanda seru ! */}
            <mesh position={[0, 0.055, 0.005]}>
              <boxGeometry args={[0.055, 0.16, 0.015]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#fef08a"
                emissiveIntensity={1}
              />
            </mesh>
            {/* Titik tanda seru ! */}
            <mesh position={[0, -0.085, 0.005]}>
              <sphereGeometry args={[0.034, 16, 16]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#fef08a"
                emissiveIntensity={1}
              />
            </mesh>
          </group>
        )}

        {/* Gelombang kejut hijau saat titik koma menempel di frame 185 */}
        {frame >= 185 && frame <= 204 && (
          <mesh
            position={[0, 0.42, 0.025]}
            scale={[ringScale, ringScale, 1]}
          >
            <ringGeometry args={[0.18, 0.24, 36]} />
            <meshStandardMaterial
              color="#bbf7d0"
              emissive="#4ade80"
              emissiveIntensity={1.2}
              transparent
              opacity={ringOpacity}
            />
          </mesh>
        )}
      </group>

      {/* KEPULAN ASAP DARI LAPTOP (ADEGAN 2: Frame 90 s/d 192) */}
      {frame >= 90 && frame <= 194 && (
        <group position={[0, 0.08, 0.08]}>
          {SMOKE_PUFFS.map((puff) => {
            const localF = frame - 90 - puff.delay;
            if (localF < 0) return null;

            // Asap berulang selama fase error, tapi berhenti menghasilkan gumpalan baru setelah frame 176
            const cycleIndex = Math.floor(localF / puff.cycle);
            const spawnFrame = 90 + puff.delay + cycleIndex * puff.cycle;
            if (spawnFrame > 176) return null;

            const age = localF % puff.cycle;
            const progress = age / puff.cycle;

            // Memudar cepat saat sukses di frame 185
            const clearFade = interpolate(frame, [182, 193], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            const y = interpolate(progress, [0, 1], [0.04, 1.35]);
            const x =
              puff.offsetX +
              puff.driftX * progress +
              Math.sin(progress * 6 + puff.id) * 0.06;
            const z = puff.offsetZ + puff.driftZ * progress;

            const scale = interpolate(
              progress,
              [0, 0.25, 0.75, 1],
              [0.35, 1.15, 1.55, 0.6],
            );
            const opacity =
              interpolate(progress, [0, 0.15, 0.7, 1], [0, 0.82, 0.55, 0]) *
              clearFade;

            if (opacity <= 0.02) return null;

            return (
              <mesh key={puff.id} position={[x, y, z]} scale={scale}>
                <icosahedronGeometry args={[puff.baseRadius, 1]} />
                <meshStandardMaterial
                  color={puff.shade}
                  roughness={0.9}
                  transparent
                  opacity={opacity}
                />
              </mesh>
            );
          })}

          {/* Percikan oranye panas di sela keyboard saat awal Error */}
          {frame >= 90 &&
            frame < 160 &&
            [0, 1, 2, 3].map((sparkIdx) => {
              const sAge = (frame - 90 + sparkIdx * 7) % 20;
              const sProg = sAge / 20;
              const sx = (sparkIdx - 1.5) * 0.18 + Math.sin(frame * 0.5 + sparkIdx) * 0.08;
              const sy = interpolate(sProg, [0, 0.5, 1], [0.02, 0.36, 0.12]);
              const sz = (sparkIdx % 2 === 0 ? 1 : -1) * 0.1 * sProg;
              const sScale = interpolate(sProg, [0, 0.2, 1], [0.4, 1, 0]);
              return (
                <mesh key={`spark-${sparkIdx}`} position={[sx, sy, sz]} scale={sScale}>
                  <octahedronGeometry args={[0.035, 0]} />
                  <meshStandardMaterial
                    color="#fb923c"
                    emissive="#f97316"
                    emissiveIntensity={1.5}
                  />
                </mesh>
              );
            })}
        </group>
      )}
    </group>
  );
};
