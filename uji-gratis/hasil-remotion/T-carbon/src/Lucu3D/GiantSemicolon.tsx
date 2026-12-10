import React, { useMemo } from "react";
import * as THREE from "three";
import {
  Easing,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { getScreenSurfaceTransform } from "./sceneLayout";

const CONFETTI_ITEMS = Array.from({ length: 22 }, (_, i) => {
  const angle = (i / 22) * Math.PI * 2 + random(`ca-${i}`) * 0.3;
  const speed = 0.55 + random(`cs-${i}`) * 0.65;
  const colors = [
    "#facc15",
    "#38bdf8",
    "#f472b6",
    "#4ade80",
    "#fb923c",
    "#c084fc",
  ];
  return {
    id: i,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed * 0.75 + 0.35,
    vz: 0.25 + random(`cz-${i}`) * 0.55,
    rotSpeed: (random(`cr-${i}`) - 0.5) * 8,
    color: colors[i % colors.length],
  };
});

export const GiantSemicolon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Membuat geometri 3D ekstrusi mulus untuk Titik Atas dan Koma Bawah
  const { dotFrontGeo, dotBackGeo, commaFrontGeo, commaBackGeo } =
    useMemo(() => {
      // 1. Shape Titik Atas (lingkaran di y = +0.155)
      const dotShape = new THREE.Shape();
      dotShape.absarc(0, 0.155, 0.062, 0, Math.PI * 2, false);

      // 2. Shape Koma Bawah (kepala bulat di y = -0.025 + ekor melengkung lancip ke kiri-bawah)
      const commaShape = new THREE.Shape();
      const r = 0.062;
      const cy = -0.025;
      // Busur atas kepala koma dari sisi kiri (-r, cy) memutar lewat atas ke sisi kanan (+r, cy)
      commaShape.moveTo(-r, cy);
      commaShape.absarc(0, cy, r, Math.PI, 0, true);
      // Dari tepi kanan kepala koma (+r, cy) melengkung turun ke ujung ekor lancip (-0.075, -0.225)
      commaShape.bezierCurveTo(
        r + 0.005,
        cy - 0.095,
        0.015,
        cy - 0.175,
        -0.072,
        cy - 0.205,
      );
      // Ujung ekor sedikit membulat kecil lalu naik lewat kurva dalam cekung ke bawah kepala koma
      commaShape.quadraticCurveTo(-0.088, cy - 0.205, -0.076, cy - 0.185);
      commaShape.bezierCurveTo(
        -0.02,
        cy - 0.145,
        -0.005,
        cy - 0.095,
        -0.018,
        cy - r + 0.005,
      );
      // Tutup ke sisi kiri kepala koma
      commaShape.quadraticCurveTo(-r, cy - r * 0.85, -r, cy);

      const frontOpts: THREE.ExtrudeGeometryOptions = {
        depth: 0.042,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.01,
        bevelSegments: 5,
        curveSegments: 32,
      };

      const backOpts: THREE.ExtrudeGeometryOptions = {
        depth: 0.02,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.026,
        bevelSegments: 4,
        curveSegments: 28,
      };

      return {
        dotFrontGeo: new THREE.ExtrudeGeometry(dotShape, frontOpts),
        dotBackGeo: new THREE.ExtrudeGeometry(dotShape, backOpts),
        commaFrontGeo: new THREE.ExtrudeGeometry(commaShape, frontOpts),
        commaBackGeo: new THREE.ExtrudeGeometry(commaShape, backOpts),
      };
    }, []);

  if (frame < 165) {
    return null;
  }

  const target = getScreenSurfaceTransform(0, 0);

  // Posisi awal di tangan robot saat robot mengangkat titik koma raksasa
  const startPos: [number, number, number] = [0.34, 0.76, 0.48];
  const startRot: [number, number, number] = [0.05, -0.35, -0.18];

  // Progress terbang menuju layar (frame 172 -> 185)
  const flyProgress = interpolate(frame, [172, 185], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const arcLift = Math.sin(flyProgress * Math.PI) * 0.3;

  const px = interpolate(flyProgress, [0, 1], [startPos[0], target.position[0]]);
  const py =
    interpolate(flyProgress, [0, 1], [startPos[1], target.position[1]]) +
    arcLift;
  const pz = interpolate(flyProgress, [0, 1], [startPos[2], target.position[2]]);

  const rx = interpolate(flyProgress, [0, 1], [startRot[0], target.rotation[0]]);
  const ry = interpolate(flyProgress, [0, 1], [startRot[1], target.rotation[1]]);
  const rz = interpolate(flyProgress, [0, 1], [startRot[2], target.rotation[2]]);

  // Skala pop-in saat muncul di tangan robot (frame 165)
  const appearScale = spring({
    frame: frame - 165,
    fps,
    config: { damping: 11, stiffness: 200, mass: 0.6 },
  });

  // Efek kenyal saat tertempel di layar (frame 185)
  const stickBounce =
    frame >= 185
      ? spring({
          frame: frame - 185,
          fps,
          config: { damping: 8, stiffness: 240, mass: 0.5 },
        })
      : 0;

  const impactSquashXY =
    frame >= 185
      ? interpolate(stickBounce, [0, 0.45, 1], [1.35, 0.95, 1.08])
      : 1.18;
  const impactSquashZ =
    frame >= 185
      ? interpolate(stickBounce, [0, 0.45, 1], [0.6, 1.1, 1.0])
      : 1.15;

  const finalScaleXY = appearScale * impactSquashXY;
  const finalScaleZ = appearScale * impactSquashZ;

  return (
    <>
      <group
        position={[px, py, pz]}
        rotation={[rx, ry, rz]}
        scale={[finalScaleXY, finalScaleXY, finalScaleZ]}
      >
        {/* Outline gelap di belakang supaya simbol ';' super tegas */}
        <group position={[0, 0, 0.006]}>
          <mesh geometry={dotBackGeo}>
            <meshStandardMaterial color="#451a03" roughness={0.6} />
          </mesh>
          <mesh geometry={commaBackGeo}>
            <meshStandardMaterial color="#451a03" roughness={0.6} />
          </mesh>
        </group>

        {/* Bodi Utama Titik Koma Raksasa Kuning Keemasan */}
        <group position={[0, 0, 0.022]}>
          <mesh geometry={dotFrontGeo} castShadow>
            <meshStandardMaterial
              color="#facc15"
              emissive="#ca8a04"
              emissiveIntensity={0.45}
              roughness={0.28}
              metalness={0.15}
            />
          </mesh>
          <mesh geometry={commaFrontGeo} castShadow>
            <meshStandardMaterial
              color="#facc15"
              emissive="#ca8a04"
              emissiveIntensity={0.45}
              roughness={0.28}
              metalness={0.15}
            />
          </mesh>
        </group>
      </group>

      {/* Partikel Perayaan / Konfeti saat Titik Koma Menempel (Frame 185+) */}
      {frame >= 185 && (
        <group position={target.position}>
          {CONFETTI_ITEMS.map((item) => {
            const elapsed = (frame - 185) / fps;
            const progress = interpolate(frame, [185, 234], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const cx = item.vx * elapsed * 1.18;
            const cy = item.vy * elapsed * 1.18 - 0.85 * elapsed * elapsed;
            const cz = item.vz * elapsed * 0.9;
            const cScale = interpolate(
              progress,
              [0, 0.12, 0.8, 1],
              [0, 1, 0.85, 0],
            );
            if (cScale <= 0.01) return null;

            return (
              <mesh
                key={item.id}
                position={[cx, cy, cz]}
                rotation={[
                  elapsed * item.rotSpeed,
                  elapsed * item.rotSpeed * 1.3,
                  elapsed * 3,
                ]}
                scale={cScale}
              >
                <boxGeometry args={[0.055, 0.055, 0.018]} />
                <meshStandardMaterial
                  color={item.color}
                  emissive={item.color}
                  emissiveIntensity={0.65}
                  roughness={0.3}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </>
  );
};
