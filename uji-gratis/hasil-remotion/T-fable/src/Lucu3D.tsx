import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/* ------------------------------------------------------------------ */
/* Garis waktu (frame, 30 fps)                                         */
/* ------------------------------------------------------------------ */
const T_ERR = 90; // detik 3: Error!
const T_IDEA = 165; // detik 5,5: ide titik koma
const T_GO = 182; // robot menerjang ke layar
const T_HIT = 194; // titik koma menempel
const T_DANCE = 208; // joget

type V3 = [number, number, number];

/* ------------------------------------------------------------------ */
/* Pembantu                                                            */
/* ------------------------------------------------------------------ */
const I = (
  f: number,
  input: number[],
  output: number[],
  easing?: (t: number) => number,
) =>
  interpolate(f, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

const jump = (f: number, start: number, dur: number, h: number) => {
  const t = (f - start) / dur;
  return t <= 0 || t >= 1 ? 0 : 4 * h * t * (1 - t);
};
const bump = (f: number, center: number, w: number) =>
  Math.max(0, 1 - Math.abs(f - center) / w);
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixColor = (a: string, b: string, t: number) =>
  "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
const ease = Easing.inOut(Easing.cubic);

/* ------------------------------------------------------------------ */
/* Tata letak meja + laptop                                            */
/* ------------------------------------------------------------------ */
const WS_POS: V3 = [0.75, 0, 0];
const WS_YAW = -0.8;
const TILT = -0.22;
const HINGE_Y = 1.02;
const HINGE_Z = -0.1;

const wsToWorld = (x: number, y: number, z: number) =>
  new THREE.Vector3(x, y, z)
    .applyEuler(new THREE.Euler(0, WS_YAW, 0))
    .add(new THREE.Vector3(...WS_POS));
const screenToWorld = (x: number, y: number, z: number) => {
  const v = new THREE.Vector3(x, y, z)
    .applyEuler(new THREE.Euler(TILT, 0, 0))
    .add(new THREE.Vector3(0, HINGE_Y, HINGE_Z));
  return wsToWorld(v.x, v.y, v.z);
};

const HOME = wsToWorld(-1.5, 0, 0.45);
const YAW_HOME = Math.PI / 2 + WS_YAW;
const SHOCK = HOME.clone().add(new THREE.Vector3(-0.55, 0, 0.75));
const LUNGE = wsToWorld(-1.45, 0, 0.1);
const DANCE = new THREE.Vector3(-1.35, 0, 0.95);
const TARGET = screenToWorld(0.36, 0.55, 0.11);

/* Posisi dasar robot, dipakai juga oleh titik koma */
const robotBase = (f: number) => {
  const k = [T_ERR, 106, T_GO, T_HIT, 198, T_DANCE];
  const beat = ((f - T_DANCE) * Math.PI) / 10;
  const dance = I(f, [T_DANCE - 2, T_DANCE + 4], [0, 1]);
  const x = I(f, k, [HOME.x, SHOCK.x, SHOCK.x, LUNGE.x, LUNGE.x, DANCE.x], ease);
  const z = I(f, k, [HOME.z, SHOCK.z, SHOCK.z, LUNGE.z, LUNGE.z, DANCE.z], ease);
  const y =
    jump(f, T_ERR + 1, 15, 0.8) +
    jump(f, 107, 9, 0.2) +
    jump(f, T_GO, 24, 0.5) +
    dance * Math.abs(Math.sin(beat)) * 0.24;
  const yaw =
    I(
      f,
      [T_ERR, 104, T_GO, T_HIT - 2, 198, T_DANCE],
      [YAW_HOME, 0.2, 0.2, 1.05, 1.05, 0],
      ease,
    ) +
    dance * Math.sin(beat) * 0.25;
  return { x, y, z, yaw, beat, dance };
};

/* ------------------------------------------------------------------ */
/* Kotak bersudut bulat                                                */
/* ------------------------------------------------------------------ */
const RBox: React.FC<{
  size: V3;
  radius?: number;
  color: string;
  position?: V3;
  rotation?: V3;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
}> = ({
  size,
  radius = 0.08,
  color,
  position,
  rotation,
  roughness = 0.45,
  metalness = 0.1,
  emissive = "#000000",
  emissiveIntensity = 0,
}) => {
  const geo = useMemo(
    () => new RoundedBoxGeometry(size[0], size[1], size[2], 5, radius),
    [size[0], size[1], size[2], radius],
  );
  return (
    <mesh
      geometry={geo}
      position={position}
      rotation={rotation}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={metalness}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  );
};

/* ------------------------------------------------------------------ */
/* Kamera                                                              */
/* ------------------------------------------------------------------ */
const CameraRig: React.FC<{ frame: number }> = ({ frame: f }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const k = [0, T_ERR, T_ERR + 8, T_IDEA, T_HIT, T_HIT + 16, 240];
  const e = Easing.inOut(Easing.sin);
  const shake =
    I(f, [T_ERR, T_ERR + 2, T_ERR + 20], [0, 1, 0]) +
    I(f, [T_HIT, T_HIT + 1, T_HIT + 10], [0, 0.6, 0]);
  const px = I(f, k, [-0.9, 0.5, 0.15, -0.7, 0.9, 0.0, -0.45], e);
  const py = I(f, k, [3.0, 2.3, 2.0, 2.3, 2.1, 2.5, 2.65], e);
  const pz = I(f, k, [9.6, 7.6, 6.7, 7.3, 6.4, 8.0, 8.5], e);
  const lx = I(f, k, [0.0, 0.1, -0.05, -0.1, 0.4, -0.2, -0.2], e);
  const ly = I(f, k, [1.2, 1.3, 1.5, 1.4, 1.45, 1.3, 1.3], e);
  // Diatur saat render (bukan useFrame) agar selalu sinkron dengan frame.
  camera.position.set(
    px + Math.sin(f * 2.3) * 0.07 * shake,
    py + Math.cos(f * 3.1) * 0.05 * shake,
    pz,
  );
  camera.fov = 35;
  camera.near = 0.1;
  camera.far = 100;
  camera.lookAt(lx, ly, 0);
  camera.updateProjectionMatrix();
  return null;
};

/* ------------------------------------------------------------------ */
/* Robot "Bito"                                                        */
/* ------------------------------------------------------------------ */
type EyeMode = "normal" | "happy" | "shock";

const Eye: React.FC<{
  x: number;
  mode: EyeMode;
  blink: number;
  px: number;
  py: number;
  pop: number;
}> = ({ x, mode, blink, px, py, pop }) => (
  <group position={[x, 0.6, 0.512]}>
    {mode === "happy" ? (
      <mesh position={[0, -0.04, 0]}>
        <torusGeometry args={[0.11, 0.034, 12, 24, Math.PI]} />
        <meshBasicMaterial color="#7df9ff" />
      </mesh>
    ) : (
      <group
        scale={mode === "shock" ? [1.35 * pop, 1.35 * pop, 1] : [1, blink, 1]}
      >
        <mesh>
          <circleGeometry args={[0.13, 32]} />
          <meshBasicMaterial color={mode === "shock" ? "#ffffff" : "#7df9ff"} />
        </mesh>
        <mesh position={[px, py, 0.006]} scale={mode === "shock" ? 0.5 : 1}>
          <circleGeometry args={[0.062, 24]} />
          <meshBasicMaterial color="#0b1330" />
        </mesh>
        <mesh position={[px + 0.025, py + 0.03, 0.012]}>
          <circleGeometry args={[0.018, 12]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    )}
  </group>
);

const Arm: React.FC<{ x: number; a: number; z: number }> = ({ x, a, z }) => (
  <group position={[x, 1.12, 0]} rotation={[a, 0, z]}>
    <mesh castShadow>
      <sphereGeometry args={[0.13, 20, 16]} />
      <meshStandardMaterial color="#f4f7fb" roughness={0.4} />
    </mesh>
    <mesh position={[0, -0.36, 0]} castShadow>
      <cylinderGeometry args={[0.08, 0.08, 0.62, 16]} />
      <meshStandardMaterial color="#dfe6f0" roughness={0.4} />
    </mesh>
    <mesh position={[0, -0.74, 0]} castShadow>
      <sphereGeometry args={[0.15, 20, 16]} />
      <meshStandardMaterial color="#ff9f1c" roughness={0.35} />
    </mesh>
  </group>
);

const Robot: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const { x, y, z, yaw, beat, dance } = robotBase(f);
  const typing = f < T_ERR ? 1 : 0;

  // Badan
  const squash =
    1 +
    typing * 0.025 * Math.sin(f * 0.63) -
    0.2 * bump(f, 107, 4) -
    0.12 * bump(f, 206, 4) +
    0.1 * jump(f, T_ERR + 1, 15, 1) -
    dance * 0.08 * (1 - Math.abs(Math.sin(beat)));
  const wide = 1 / Math.sqrt(squash);
  const leanX = I(
    f,
    [T_ERR, 96, 150, T_GO, T_HIT, 200],
    [0.12, -0.2, 0, 0, 0.25, 0],
  );
  const rollZ = dance * Math.sin(beat) * 0.14;

  // Kepala
  const glance = I(f, [44, 52, 70, 78], [0, 1, 1, 0], ease);
  const spin = I(f, [98, 132], [0, Math.PI * 4], ease);
  const headYaw =
    I(
      f,
      [T_ERR, 96, 140, 160, T_GO, T_HIT, 200],
      [mix(0.2, -0.7, glance), 0, 0, 0.5, 0.3, 0.1, 0],
    ) + spin;
  const dizzy = f >= 130 ? I(f, [130, 165], [1, 0]) : 0;
  const headTilt =
    typing * Math.sin(f * 0.21) * 0.05 +
    dizzy * Math.sin(f * 0.7) * 0.22 -
    dance * Math.sin(beat) * 0.2 +
    glance * -0.12;
  const headNod = typing * Math.sin(f * 0.4) * 0.03;

  // Lengan (A = sisi +x, B = sisi -x)
  const ka = [T_ERR, 94, 148, 158, T_IDEA, T_IDEA + 6, T_GO, T_HIT - 3, 200, T_DANCE];
  const tap = Math.sin(f * 1.7) * 0.13;
  const shake =
    I(f, [94, 100, 140, 148], [0, 1, 1, 0]) * Math.sin(f * 2.3) * 0.12;
  const danceA = -1.5 - 1.3 * Math.max(0, Math.sin(beat));
  const danceB = -1.5 - 1.3 * Math.max(0, -Math.sin(beat));
  const aA =
    I(f, ka, [-1.42 + tap, -2.75, -2.75, -0.4, -0.4, -3.14, -3.14, -2.2, -2.2, danceA]) +
    shake;
  const zA = I(f, ka, [-0.25, 0.55, 0.55, 0.15, 0.15, 0.9, 0.9, 0.25, 0.25, 0.5]);
  const aB =
    I(f, ka, [-1.42 - tap, -2.75, -2.75, -0.4, -0.4, -0.6, -0.6, -0.9, -0.9, danceB]) -
    shake;
  const zB = I(f, ka, [0.25, -0.55, -0.55, -0.15, -0.15, -0.35, -0.35, -0.2, -0.2, -0.5]);

  // Wajah
  const mode: EyeMode =
    (f >= 54 && f < 68) || f >= T_HIT + 2
      ? "happy"
      : f >= T_ERR && f < 150
        ? "shock"
        : "normal";
  const blink = 1 - 0.9 * Math.max(bump(f, 26, 3), bump(f, 156, 3));
  const pop = spring({ frame: f - T_ERR, fps, config: { damping: 8, stiffness: 200 } });
  let px = mix(0.04, 0, glance);
  let py = 0;
  if (mode === "shock") {
    const orbit = f >= 126 ? 0.06 : 0.015;
    px = Math.cos(f * 0.9) * orbit;
    py = Math.sin(f * 0.9) * orbit;
  } else if (f >= T_IDEA) {
    px = 0.045;
    py = 0.04;
  }
  const brows = f >= T_IDEA && f < T_HIT + 2;

  const errAmt = f >= T_ERR && f < T_HIT ? 1 : 0;
  const mood =
    f >= T_HIT
      ? "#7dff8a"
      : errAmt
        ? mixColor("#ff3b3b", "#7a0c0c", 0.5 + 0.5 * Math.sin(f * 0.9))
        : f >= T_IDEA
          ? "#ffe45c"
          : "#5ef2ff";
  const antWobble =
    Math.sin(f * 0.5) * 0.08 +
    I(f, [T_ERR, T_ERR + 4, 150, 165], [0, 1, 1, 0]) * Math.sin(f * 1.6) * 0.45 +
    dance * Math.sin(beat * 2) * 0.3;

  return (
    <group position={[x, y, z]} rotation={[0, yaw, 0]}>
      {/* Kaki */}
      {[-0.27, 0.27].map((lx) => (
        <group key={lx} position={[lx, 0, 0]}>
          <RBox size={[0.34, 0.16, 0.48]} radius={0.07} color="#27325c" position={[0, 0.08, 0.06]} />
          <mesh position={[0, 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.34, 16]} />
            <meshStandardMaterial color="#dfe6f0" roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Badan + kepala, ikut gepeng-melar */}
      <group position={[0, 0.42, 0]} scale={[wide, squash, wide]} rotation={[leanX, 0, rollZ]}>
        <group position={[0, -0.42, 0]}>
          <RBox size={[1.0, 0.86, 0.8]} radius={0.2} color="#19c8b9" position={[0, 0.85, 0]} roughness={0.35} />
          {/* Panel dada */}
          <RBox size={[0.5, 0.36, 0.06]} radius={0.03} color="#14213d" position={[0, 0.88, 0.4]} />
          <mesh position={[0, 0.88, 0.435]}>
            <circleGeometry args={[0.1, 24]} />
            <meshBasicMaterial color={mood} />
          </mesh>
          {[-0.16, 0.16].map((bx) => (
            <mesh key={bx} position={[bx, 0.62, 0.405]}>
              <circleGeometry args={[0.035, 16]} />
              <meshBasicMaterial color="#ff9f1c" />
            </mesh>
          ))}

          <Arm x={0.62} a={aA} z={zA} />
          <Arm x={-0.62} a={aB} z={zB} />

          {/* Leher */}
          <mesh position={[0, 1.31, 0]}>
            <cylinderGeometry args={[0.13, 0.15, 0.14, 16]} />
            <meshStandardMaterial color="#27325c" />
          </mesh>

          {/* Kepala */}
          <group position={[0, 1.33, 0]} rotation={[headNod, headYaw, headTilt]}>
            <RBox size={[1.26, 0.96, 0.96]} radius={0.26} color="#f4f7fb" position={[0, 0.55, 0]} roughness={0.3} />
            <RBox size={[1.02, 0.68, 0.1]} radius={0.05} color="#14213d" position={[0, 0.55, 0.45]} roughness={0.2} />
            <Eye x={-0.25} mode={mode} blink={blink} px={px} py={py} pop={pop} />
            <Eye x={0.25} mode={mode} blink={blink} px={px} py={py} pop={pop} />
            {brows
              ? [-1, 1].map((s) => (
                  <mesh key={s} position={[s * 0.25, 0.79, 0.514]} rotation={[0, 0, s * 0.35]}>
                    <planeGeometry args={[0.24, 0.05]} />
                    <meshBasicMaterial color="#7df9ff" />
                  </mesh>
                ))
              : null}
            {/* Mulut */}
            {mode === "shock" ? (
              <mesh position={[0, 0.37, 0.512]} scale={[1, 1.35, 1]}>
                <ringGeometry args={[0.045, 0.085, 24]} />
                <meshBasicMaterial color="#ff8fab" />
              </mesh>
            ) : f >= T_HIT + 2 ? (
              <mesh position={[0, 0.43, 0.512]}>
                <circleGeometry args={[0.14, 24, Math.PI, Math.PI]} />
                <meshBasicMaterial color="#ff8fab" />
              </mesh>
            ) : (
              <mesh position={[0, 0.42, 0.512]} rotation={[0, 0, Math.PI]}>
                <torusGeometry args={[0.09, 0.022, 10, 20, Math.PI]} />
                <meshBasicMaterial color="#7df9ff" />
              </mesh>
            )}
            {/* Pipi */}
            {[-0.42, 0.42].map((cx) => (
              <mesh key={cx} position={[cx, 0.42, 0.512]}>
                <circleGeometry args={[0.05, 16]} />
                <meshBasicMaterial color="#ff5d8f" transparent opacity={0.7} />
              </mesh>
            ))}
            {/* Telinga */}
            {[-0.66, 0.66].map((ex) => (
              <mesh key={ex} position={[ex, 0.55, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.17, 0.17, 0.12, 24]} />
                <meshStandardMaterial color="#ff9f1c" roughness={0.35} />
              </mesh>
            ))}
            {/* Ventilasi belakang kepala (terlihat saat kepala berputar) */}
            {[-0.12, 0, 0.12].map((vy) => (
              <mesh key={vy} position={[0, 0.55 + vy, -0.485]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[0.5, 0.05]} />
                <meshBasicMaterial color="#27325c" />
              </mesh>
            ))}
            {/* Antena */}
            <group position={[0, 1.02, 0]} rotation={[0, 0, antWobble]}>
              <mesh position={[0, 0.16, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 0.32, 8]} />
                <meshStandardMaterial color="#27325c" />
              </mesh>
              <mesh position={[0, 0.36, 0]}>
                <sphereGeometry args={[0.1, 20, 16]} />
                <meshStandardMaterial color={mood} emissive={mood} emissiveIntensity={1.2} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Meja + laptop + asap                                                */
/* ------------------------------------------------------------------ */
const CODE: [number, number, string][][] = [
  [
    [0, 0.28, "#ff7ab6"],
    [0.32, 0.4, "#7df9ff"],
  ],
  [
    [0.12, 0.5, "#ffd166"],
    [0.66, 0.3, "#c3f584"],
  ],
  [
    [0.12, 0.22, "#ff7ab6"],
    [0.38, 0.55, "#ffffff"],
  ],
  [[0.24, 0.6, "#7df9ff"]],
  [
    [0.12, 0.36, "#ffd166"],
    [0.52, 0.34, "#c3f584"],
  ],
];

const Workstation: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const ok = I(f, [T_HIT, T_HIT + 3], [0, 1]);
  const err = f >= T_ERR ? 1 - ok : 0;
  const flash = bump(f, T_HIT + 1, 4) * 0.8;
  let screen = "#10244d";
  if (err > 0) {
    screen = mixColor("#ff2a2a", "#9a1010", 0.5 + 0.5 * Math.sin(f * 0.9));
  }
  screen = mixColor(screen, "#12c257", ok);
  screen = mixColor(screen, "#ffffff", flash);

  const prog = I(f, [8, 86], [0, 5]);
  const lineOpacity = f < T_ERR ? 1 : mix(0.3, 0.95, ok);
  const x0 = -0.63;
  const curLine = Math.min(4, Math.floor(prog));
  const curLen = (() => {
    const segs = CODE[curLine];
    const last = segs[segs.length - 1];
    return Math.min(1, prog - curLine) * (last[0] + last[1]);
  })();

  const jitter = err * I(f, [T_ERR, T_ERR + 3], [0, 1]);
  const xPop = spring({ frame: f - T_ERR - 1, fps, config: { damping: 8, stiffness: 180 } });
  const smokeFade = I(f, [T_HIT - 6, T_HIT + 12], [1, 0]);

  return (
    <group position={WS_POS} rotation={[0, WS_YAW, 0]}>
      {/* Meja */}
      <RBox size={[1.9, 0.1, 1.5]} radius={0.04} color="#f3dfbf" position={[0, 0.9, 0.35]} />
      <mesh position={[0, 0.44, 0.35]} castShadow>
        <cylinderGeometry args={[0.09, 0.09, 0.84, 20]} />
        <meshStandardMaterial color="#27325c" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.03, 0.35]} castShadow receiveShadow>
        <cylinderGeometry args={[0.5, 0.56, 0.06, 32]} />
        <meshStandardMaterial color="#27325c" roughness={0.4} />
      </mesh>

      {/* Laptop */}
      <group
        position={[
          Math.sin(f * 3.1) * 0.014 * jitter,
          0.95 + jump(f, T_ERR, 8, 0.14) + jump(f, T_HIT, 7, 0.08),
          0,
        ]}
        rotation={[0, 0, Math.sin(f * 2.7) * 0.025 * jitter]}
      >
        <RBox size={[1.6, 0.07, 1.05]} radius={0.03} color="#c9d3e0" position={[0, 0.035, 0.425]} metalness={0.5} roughness={0.3} />
        <mesh position={[0, 0.0715, 0.3]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.36, 0.5]} />
          <meshStandardMaterial color="#2b3350" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.0715, 0.77]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.42, 0.24]} />
          <meshStandardMaterial color="#aab6c8" roughness={0.3} />
        </mesh>

        <group position={[0, 0.07, HINGE_Z]} rotation={[TILT, 0, 0]}>
          <RBox size={[1.6, 1.08, 0.06]} radius={0.03} color="#c9d3e0" position={[0, 0.54, 0]} metalness={0.5} roughness={0.3} />
          <mesh position={[0, 0.55, 0.032]}>
            <planeGeometry args={[1.46, 0.94]} />
            <meshBasicMaterial color={screen} />
          </mesh>

          {/* Baris kode */}
          {CODE.map((segs, i) => {
            const p = Math.max(0, Math.min(1, prog - i));
            const last = segs[segs.length - 1];
            const r = p * (last[0] + last[1]);
            return segs.map(([sx, sw, color], j) => {
              const w = Math.max(0, Math.min(sw, r - sx));
              if (w < 0.002) return null;
              return (
                <mesh
                  key={`${i}-${j}`}
                  position={[x0 + sx + w / 2, 0.88 - i * 0.155, 0.036]}
                  scale={[w, 1, 1]}
                >
                  <planeGeometry args={[1, 0.07]} />
                  <meshBasicMaterial
                    color={ok > 0.5 ? "#ffffff" : color}
                    transparent
                    opacity={lineOpacity}
                  />
                </mesh>
              );
            });
          })}
          {/* Kursor: berkedip di tempat titik koma seharusnya berada */}
          {f < T_ERR && f % 10 < 6 ? (
            <mesh position={[x0 + curLen + 0.04, 0.88 - curLine * 0.155, 0.037]}>
              <planeGeometry args={[0.035, 0.1]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          ) : null}

          {/* Tanda silang saat error */}
          {err > 0.5
            ? [-1, 1].map((s) => (
                <mesh
                  key={s}
                  position={[0, 0.55, 0.04]}
                  rotation={[0, 0, (s * Math.PI) / 4]}
                  scale={xPop}
                >
                  <planeGeometry args={[0.8, 0.14]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              ))
            : null}
        </group>

        {/* Cahaya dari layar */}
        <pointLight position={[0, 0.7, 0.9]} color={screen} intensity={9} distance={7} />

        {/* Asap */}
        {f >= T_ERR + 3 && smokeFade > 0
          ? new Array(12).fill(0).map((_, i) => {
              const age = f - (T_ERR + 3) - i * 3;
              if (age < 0) return null;
              const t = (age % 36) / 36;
              const sx = (rand(i) - 0.5) * 1.2;
              return (
                <mesh
                  key={i}
                  position={[
                    sx + Math.sin(t * 5 + i) * 0.14,
                    0.1 + t * 1.9,
                    0.25 + (rand(i + 9) - 0.5) * 0.5,
                  ]}
                  scale={0.13 + t * 0.34}
                >
                  <sphereGeometry args={[1, 16, 12]} />
                  <meshStandardMaterial
                    color="#5a5f6e"
                    transparent
                    opacity={0.65 * (1 - t) * Math.min(1, t * 6) * smokeFade}
                    depthWrite={false}
                    roughness={1}
                  />
                </mesh>
              );
            })
          : null}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Titik koma raksasa + efek tempel                                    */
/* ------------------------------------------------------------------ */
const Semicolon: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  if (f < T_IDEA + 1) return null;
  const b = robotBase(f);
  const hold = new THREE.Vector3(1.3, 2.3, 0.05)
    .applyEuler(new THREE.Euler(0, b.yaw, 0))
    .add(new THREE.Vector3(b.x, b.y, b.z));
  const t = I(f, [T_GO + 2, T_HIT], [0, 1], Easing.in(Easing.quad));
  const pos = hold.clone().lerp(TARGET, t);
  pos.y += Math.sin(Math.PI * t) * 0.35;
  const pop = spring({ frame: f - T_IDEA - 1, fps, config: { damping: 9, stiffness: 170 } });
  const hit = spring({ frame: f - T_HIT, fps, config: { damping: 6, stiffness: 260 } });
  const s = pop * (f >= T_HIT ? 1.35 - 0.35 * hit : 1);
  const wobble = (1 - t) * Math.sin(f * 0.45) * 0.12;

  return (
    <>
      <group
        position={[pos.x, pos.y, pos.z]}
        rotation={[mix(0, TILT, t), mix(b.yaw * 0.4, WS_YAW, t), (1 - t) * -Math.PI * 2 * (t > 0 ? 1 : 0) + wobble, "YXZ"]}
        scale={[s, s, s * 0.55]}
      >
        <mesh position={[0, 0.27, 0]} castShadow>
          <sphereGeometry args={[0.17, 28, 20]} />
          <meshStandardMaterial color="#ffd60a" emissive="#ff9500" emissiveIntensity={0.45} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.17, 0]} castShadow>
          <sphereGeometry args={[0.17, 28, 20]} />
          <meshStandardMaterial color="#ffd60a" emissive="#ff9500" emissiveIntensity={0.45} roughness={0.3} />
        </mesh>
        <mesh position={[-0.075, -0.36, 0]} rotation={[0, 0, Math.PI - 0.5]} castShadow>
          <coneGeometry args={[0.125, 0.36, 24]} />
          <meshStandardMaterial color="#ffd60a" emissive="#ff9500" emissiveIntensity={0.45} roughness={0.3} />
        </mesh>
      </group>

      {/* Kilau ide di sekitar titik koma */}
      {f < T_GO + 2
        ? new Array(6).fill(0).map((_, i) => {
            const a = (i / 6) * Math.PI * 2 + f * 0.12;
            return (
              <mesh
                key={i}
                position={[hold.x + Math.cos(a) * 0.62 * pop, hold.y + Math.sin(a) * 0.72 * pop, hold.z]}
                rotation={[f * 0.2, f * 0.15, 0]}
                scale={0.07 * pop}
              >
                <octahedronGeometry args={[1, 0]} />
                <meshBasicMaterial color="#fff3a3" />
              </mesh>
            );
          })
        : null}

      {/* Cincin benturan */}
      {f >= T_HIT && f < T_HIT + 16 ? (
        <mesh
          position={[TARGET.x, TARGET.y, TARGET.z]}
          rotation={[TILT, WS_YAW, 0, "YXZ"]}
          scale={I(f, [T_HIT, T_HIT + 16], [0.3, 2.6], Easing.out(Easing.quad))}
        >
          <torusGeometry args={[0.5, 0.03, 8, 48]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={I(f, [T_HIT, T_HIT + 16], [1, 0])} />
        </mesh>
      ) : null}

      {/* Konfeti */}
      {f >= T_HIT
        ? new Array(54).fill(0).map((_, i) => {
            const tt = (f - T_HIT) / 30;
            const vx = (rand(i) - 0.5) * 6;
            const vy = 2.5 + rand(i + 50) * 4.5;
            const vz = 0.5 + rand(i + 100) * 3;
            const py = Math.max(0.03, TARGET.y + vy * tt - 4.2 * tt * tt);
            const landed = py <= 0.031;
            const colors = ["#ffd60a", "#ff5d8f", "#5ef2ff", "#7dff8a", "#ffffff", "#ff9f1c"];
            return (
              <mesh
                key={i}
                position={[TARGET.x + vx * tt, py, TARGET.z + vz * tt]}
                rotation={
                  landed
                    ? [Math.PI / 2, 0, i]
                    : [tt * (3 + rand(i + 7) * 9), tt * (2 + rand(i + 3) * 8), i]
                }
                castShadow
              >
                <boxGeometry args={[0.1, 0.1, 0.015]} />
                <meshStandardMaterial
                  color={colors[i % colors.length]}
                  emissive={colors[i % colors.length]}
                  emissiveIntensity={0.35}
                />
              </mesh>
            );
          })
        : null}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Panggung, hiasan, cahaya                                            */
/* ------------------------------------------------------------------ */
const Stage: React.FC<{ frame: number }> = ({ frame: f }) => {
  const ok = I(f, [T_HIT, T_HIT + 6], [0, 1]);
  const err = f >= T_ERR ? I(f, [T_ERR, T_ERR + 3], [0, 1]) * (1 - ok) : 0;
  const stage = mixColor(mixColor("#4b3fa8", "#7a2c4e", err), "#2a8f6a", ok);
  const shapes = ["#ff7ab6", "#7df9ff", "#ffd166", "#c3f584", "#b69cff"];
  return (
    <>
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <cylinderGeometry args={[4.9, 5.1, 0.3, 72]} />
        <meshStandardMaterial color={stage} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.55, 4.7, 72]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.35} />
      </mesh>

      {/* Bentuk-bentuk melayang di latar */}
      {new Array(12).fill(0).map((_, i) => {
        const bx = (rand(i + 1) - 0.5) * 15;
        const by = 1.2 + rand(i + 21) * 4.6 + Math.sin(f * 0.05 + i) * 0.18;
        const bz = -3.2 - rand(i + 41) * 4;
        const kind = i % 4;
        return (
          <mesh
            key={i}
            position={[bx, by, bz]}
            rotation={[f * 0.02 + i, f * 0.027 + i * 2, 0]}
            scale={0.22 + rand(i + 61) * 0.25}
          >
            {kind === 0 ? <octahedronGeometry args={[1, 0]} /> : null}
            {kind === 1 ? <torusGeometry args={[0.8, 0.3, 12, 28]} /> : null}
            {kind === 2 ? <boxGeometry args={[1.3, 1.3, 1.3]} /> : null}
            {kind === 3 ? <icosahedronGeometry args={[1, 0]} /> : null}
            <meshStandardMaterial color={shapes[i % shapes.length]} roughness={0.4} flatShading />
          </mesh>
        );
      })}

      <ambientLight intensity={0.85} color="#d5dbff" />
      <directionalLight
        position={[4, 7.5, 6]}
        intensity={2.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-5, 4, -6]} intensity={1.6} color="#9d8bff" />
      <pointLight
        position={[-2.5, 3.2, 3]}
        color="#ff2a2a"
        intensity={err * (22 + 10 * Math.sin(f * 0.9))}
        distance={12}
      />
      <pointLight position={[-2.5, 3.2, 3]} color="#9dffb0" intensity={ok * 18} distance={12} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Teks HTML di atas kanvas                                            */
/* ------------------------------------------------------------------ */
const FONT = '"Segoe UI", "Trebuchet MS", Verdana, Arial, sans-serif';

const Overlay: React.FC<{ frame: number; fps: number }> = ({ frame: f, fps }) => {
  const titleIn = spring({ frame: f - 6, fps, config: { damping: 12 } });
  const titleOut = I(f, [80, 90], [0, 1]);
  const errIn = spring({ frame: f - T_ERR, fps, config: { damping: 7, stiffness: 220 } });
  const errOut = I(f, [T_IDEA - 6, T_IDEA + 2], [1, 0]);
  const subIn = spring({ frame: f - T_ERR - 10, fps, config: { damping: 12 } });
  const endIn = spring({ frame: f - (T_HIT + 8), fps, config: { damping: 11 } });

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {/* Judul */}
      {f < 92 ? (
        <div
          style={{
            position: "absolute",
            top: 54,
            width: "100%",
            textAlign: "center",
            opacity: Math.min(1, titleIn) * (1 - titleOut),
            transform: `translateY(${(1 - titleIn) * -160 - titleOut * 80}px) scale(${0.9 + 0.1 * titleIn})`,
          }}
        >
          <div
            style={{
              fontSize: 84,
              fontWeight: 900,
              color: "#ffffff",
              letterSpacing: 1,
              textShadow: "0 6px 0 #2a1f6b, 0 14px 30px rgba(0,0,0,0.45)",
            }}
          >
            Robot Kecil <span style={{ color: "#ffd60a" }}>&amp;</span> Titik Koma yang Hilang
          </div>
          <div
            style={{
              marginTop: 14,
              fontSize: 38,
              fontWeight: 600,
              color: "#c9d0ff",
              opacity: I(f, [22, 34], [0, 1]),
            }}
          >
            Bito lagi asyik ngoding… tik-tik-tik!
          </div>
        </div>
      ) : null}

      {/* Error! */}
      {f >= T_ERR && errOut > 0 ? (
        <div
          style={{
            position: "absolute",
            top: 40,
            left: "50%",
            width: 1000,
            textAlign: "center",
            opacity: errOut,
            transform: `translate(${Math.sin(f * 2.9) * 7}px, ${Math.cos(f * 3.7) * 6}px) rotate(${-5 + Math.sin(f * 1.3) * 2}deg) scale(${errIn})`,
          }}
        >
          <div
            style={{
              fontSize: 210,
              fontWeight: 900,
              lineHeight: 1,
              color: "#ff2d2d",
              WebkitTextStroke: "6px #ffffff",
              paintOrder: "stroke fill",
              textShadow: "0 10px 0 #7a0c0c, 0 0 60px rgba(255,45,45,0.8)",
            }}
          >
            Error!
          </div>
          <div
            style={{
              display: "inline-block",
              marginTop: 18,
              padding: "12px 30px",
              borderRadius: 16,
              background: "rgba(20,8,12,0.85)",
              border: "3px solid #ff2d2d",
              color: "#ffd0d0",
              fontFamily: 'Consolas, "Courier New", monospace',
              fontSize: 40,
              fontWeight: 700,
              transform: `scale(${subIn})`,
            }}
          >
            SyntaxError: &apos;;&apos; hilang di baris 5
          </div>
        </div>
      ) : null}

      {/* Pesan penutup */}
      {f >= T_HIT + 8 ? (
        <div
          style={{
            position: "absolute",
            bottom: 62,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            opacity: Math.min(1, endIn),
            transform: `translateY(${(1 - endIn) * 140}px) scale(${0.85 + 0.15 * endIn})`,
          }}
        >
          <div
            style={{
              padding: "22px 54px",
              borderRadius: 999,
              background: "rgba(6,44,28,0.86)",
              border: "5px solid #7dff8a",
              boxShadow: "0 14px 40px rgba(0,0,0,0.4)",
              color: "#ffffff",
              fontSize: 66,
              fontWeight: 800,
            }}
          >
            Satu <span style={{ color: "#ffd60a" }}>titik koma</span> bisa mengubah segalanya.
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Komposisi                                                           */
/* ------------------------------------------------------------------ */
export const Lucu3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const ok = I(frame, [T_HIT, T_HIT + 6], [0, 1]);
  const err = frame >= T_ERR ? I(frame, [T_ERR, T_ERR + 3], [0, 1]) * (1 - ok) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#140f38" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 38%, #5a45c9 0%, #2a1f7a 48%, #120d33 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          opacity: err * (0.8 + 0.2 * Math.sin(frame * 0.9)),
          background:
            "radial-gradient(ellipse at 50% 38%, #d83a4a 0%, #7a1530 50%, #2a0714 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          opacity: ok,
          background:
            "radial-gradient(ellipse at 50% 38%, #3fd08a 0%, #14806a 50%, #06312f 100%)",
        }}
      />

      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: 35, position: [0, 2.6, 9], near: 0.1, far: 100 }}
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <CameraRig frame={frame} />
        <Stage frame={frame} />
        <Workstation frame={frame} fps={fps} />
        <Robot frame={frame} fps={fps} />
        <Semicolon frame={frame} fps={fps} />
      </ThreeCanvas>

      <Overlay frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
