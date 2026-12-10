import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ---------- Konstanta & util ----------
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FONT = "'Segoe UI', 'Trebuchet MS', Arial, sans-serif";
const MONO = "Consolas, 'Courier New', monospace";
const INK = "#12202b";
const BODY = "#5fd3c0";
const OUTLINE = "#0d2a33";
const ARM_LEN = 120;
const LID = { left: 1040, top: 316, width: 600, height: 400 };
const BASE = { left: 1010, top: 716, width: 660, height: 26 };
const DESK_TOP = 740;
const TYPE_TEXT = "buatkan aplikasi!";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp = (f: number, input: number[], output: number[]) =>
  interpolate(f, input, output, CL);

const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const STARS = Array.from({ length: 70 }, (_, i) => ({
  x: rnd(i) * 1920,
  y: rnd(i + 100) * 620,
  r: 1 + rnd(i + 200) * 2,
}));

// ---------- TOKOH UTAMA (satu komponen untuk semua adegan) ----------
type EyeKind = "open" | "sleepy" | "happy" | "wide" | "x";
type MouthKind = "smile" | "grin" | "o" | "flat" | "wavy";

type Pose = {
  eyes: EyeKind;
  mouth: MouthKind;
  /** 0 = tangan ke bawah, 90 = ke samping, 180 = ke atas */
  lArm: number;
  rArm: number;
  rot?: number;
  dx?: number;
  dy?: number;
  sx?: number;
  sy?: number;
  sweat?: boolean;
};

const Eye: React.FC<{ x: number; y: number; kind: EyeKind }> = ({
  x,
  y,
  kind,
}) => {
  if (kind === "wide") {
    return (
      <g>
        <circle cx={x} cy={y} r={21} fill="#fff" stroke={INK} strokeWidth={4} />
        <circle cx={x} cy={y + 2} r={10} fill={INK} />
        <circle cx={x + 4} cy={y - 3} r={3.5} fill="#fff" />
      </g>
    );
  }
  if (kind === "sleepy") {
    return (
      <g>
        <circle cx={x} cy={y} r={13} fill={INK} />
        <rect x={x - 15} y={y - 15} width={30} height={15} fill={BODY} />
        <line
          x1={x - 14}
          y1={y}
          x2={x + 14}
          y2={y}
          stroke={INK}
          strokeWidth={4}
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (kind === "happy") {
    return (
      <path
        d={`M ${x - 14} ${y + 4} Q ${x} ${y - 14} ${x + 14} ${y + 4}`}
        fill="none"
        stroke={INK}
        strokeWidth={6}
        strokeLinecap="round"
      />
    );
  }
  if (kind === "x") {
    return (
      <g stroke={INK} strokeWidth={5} strokeLinecap="round">
        <line x1={x - 10} y1={y - 10} x2={x + 10} y2={y + 10} />
        <line x1={x + 10} y1={y - 10} x2={x - 10} y2={y + 10} />
      </g>
    );
  }
  return (
    <g>
      <circle cx={x} cy={y} r={13} fill={INK} />
      <circle cx={x + 4} cy={y - 4} r={4} fill="#fff" />
    </g>
  );
};

const Mouth: React.FC<{ kind: MouthKind }> = ({ kind }) => {
  if (kind === "grin") {
    return <path d="M 122 232 Q 150 266 178 232 Z" fill={INK} />;
  }
  if (kind === "o") {
    return <ellipse cx={150} cy={244} rx={9} ry={12} fill={INK} />;
  }
  if (kind === "flat") {
    return (
      <line
        x1={136}
        y1={242}
        x2={164}
        y2={242}
        stroke={INK}
        strokeWidth={5}
        strokeLinecap="round"
      />
    );
  }
  if (kind === "wavy") {
    return (
      <path
        d="M 126 242 Q 134 232 142 242 T 158 242 T 174 242"
        fill="none"
        stroke={INK}
        strokeWidth={5}
        strokeLinecap="round"
      />
    );
  }
  return (
    <path
      d="M 128 236 Q 150 256 172 236"
      fill="none"
      stroke={INK}
      strokeWidth={5}
      strokeLinecap="round"
    />
  );
};

/**
 * Tokoh: bola mint berwajah dengan kaki kecil dan dua lengan.
 * Posisinya tetap; semua gerakan (squash, stretch, rotasi, lengan) lewat `pose`.
 */
const Hero: React.FC<{ pose: Pose }> = ({ pose }) => {
  const sx = pose.sx ?? 1;
  const sy = pose.sy ?? 1;
  const rot = pose.rot ?? 0;
  const dx = pose.dx ?? 0;
  const dy = pose.dy ?? 0;

  // side: +1 = lengan kiri (keluar ke kiri), -1 = lengan kanan (keluar ke kanan)
  const arm = (side: 1 | -1, px: number, py: number, angle: number) => (
    <g transform={`translate(${px} ${py}) rotate(${side * angle})`}>
      <line
        x1={0}
        y1={0}
        x2={0}
        y2={ARM_LEN}
        stroke={OUTLINE}
        strokeWidth={36}
        strokeLinecap="round"
      />
      <line
        x1={0}
        y1={0}
        x2={0}
        y2={ARM_LEN}
        stroke={BODY}
        strokeWidth={24}
        strokeLinecap="round"
      />
      <circle cx={0} cy={ARM_LEN} r={19} fill={BODY} stroke={OUTLINE} strokeWidth={6} />
    </g>
  );

  return (
    <svg
      width={360}
      height={432}
      viewBox="0 0 300 360"
      style={{ position: "absolute", left: 640, top: 344, overflow: "visible" }}
    >
      <g
        transform={`translate(${150 + dx} ${340 + dy}) rotate(${rot}) scale(${sx} ${sy}) translate(-150 -340)`}
      >
        {/* kaki */}
        <ellipse cx={118} cy={334} rx={24} ry={12} fill={OUTLINE} />
        <ellipse cx={182} cy={334} rx={24} ry={12} fill={OUTLINE} />
        {/* badan */}
        <ellipse
          cx={150}
          cy={200}
          rx={105}
          ry={118}
          fill={BODY}
          stroke={OUTLINE}
          strokeWidth={6}
        />
        {/* pipi */}
        <ellipse cx={92} cy={222} rx={13} ry={8} fill="#ff7b9c" opacity={0.6} />
        <ellipse cx={208} cy={222} rx={13} ry={8} fill="#ff7b9c" opacity={0.6} />
        {/* lengan */}
        {arm(1, 50, 236, pose.lArm)}
        {arm(-1, 250, 236, pose.rArm)}
        {/* wajah */}
        <Eye x={115} y={188} kind={pose.eyes} />
        <Eye x={185} y={188} kind={pose.eyes} />
        <Mouth kind={pose.mouth} />
        {pose.sweat && (
          <path
            d="M 236 146 Q 248 166 236 178 Q 224 166 236 146 Z"
            fill="#8fdcff"
            stroke={OUTLINE}
            strokeWidth={3}
          />
        )}
      </g>
    </svg>
  );
};

// ---------- LAPTOP ----------
const Laptop: React.FC<{
  shake?: number;
  glow?: number;
  glowColor?: string;
  tint?: number;
  children: React.ReactNode;
}> = ({ shake = 0, glow = 0, glowColor = "#ff5a36", tint = 0, children }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      transform: `translate(${shake}px, ${Math.abs(shake) * 0.3}px)`,
    }}
  >
    <div
      style={{
        position: "absolute",
        ...LID,
        background: "#c3ccd8",
        borderRadius: "26px 26px 10px 10px",
        boxShadow: `0 0 ${glow}px ${glowColor}, 0 30px 50px rgba(0,0,0,0.5)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 18,
          top: 18,
          width: 564,
          height: 356,
          borderRadius: 10,
          overflow: "hidden",
          background: "#0e1626",
        }}
      >
        {children}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `rgba(255,70,30,${tint})`,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 292,
          top: 7,
          width: 8,
          height: 8,
          borderRadius: 4,
          background: "#2a3340",
        }}
      />
    </div>
    <div
      style={{
        position: "absolute",
        ...BASE,
        background: "#a9b3c2",
        borderRadius: "4px 4px 20px 20px",
        boxShadow: "0 12px 24px rgba(0,0,0,0.45)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 230,
          top: 0,
          width: 200,
          height: 9,
          borderRadius: "0 0 10px 10px",
          background: "#8c97a8",
        }}
      />
    </div>
  </div>
);

type Status = { cpu: number; temp: number; fan: number };

const CODE: Array<Array<[string, string]>> = [
  [["function", "#c792ea"], [" buatAplikasi() {", "#82aaff"]],
  [["  const", "#c792ea"], [" ide = ", "#e6edf3"], ['"keren!"', "#c3e88d"], [";", "#e6edf3"]],
  [["  for", "#c792ea"], [" (let i = 0; i < 1000; i++) {", "#e6edf3"]],
  [["    tulisKode", "#82aaff"], ["(i);", "#e6edf3"]],
  [["  }", "#e6edf3"]],
  [["  return", "#c792ea"], [' "aplikasi jadi!";', "#c3e88d"]],
  [["}", "#e6edf3"]],
];

/** Editor kode; tiap baris muncul sendiri mulai dari `codeStart`. */
const CodeScreen: React.FC<{ codeStart: number; status?: Status }> = ({
  codeStart,
  status,
}) => {
  const f = useCurrentFrame();
  const done = f > codeStart + CODE.length * 9 + 6;
  const caretOn = done && Math.floor(f / 8) % 2 === 0;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#1e2233",
        fontFamily: MONO,
        fontSize: 22,
      }}
    >
      {CODE.map((tokens, i) => {
        const s = codeStart + i * 9;
        const op = lerp(f, [s, s + 6], [0, 1]);
        const x = lerp(f, [s, s + 6], [-18, 0]);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 80,
              top: 22 + i * 34,
              whiteSpace: "pre",
              color: "#e6edf3",
              opacity: op,
              transform: `translateX(${x}px)`,
            }}
          >
            <span style={{ position: "absolute", left: -56, color: "#4a5170" }}>
              {i + 1}
            </span>
            {tokens.map(([t, c], j) => (
              <span key={j} style={{ color: c }}>
                {t}
              </span>
            ))}
          </div>
        );
      })}
      {caretOn && (
        <div
          style={{
            position: "absolute",
            left: 96,
            top: 22 + (CODE.length - 1) * 34,
            width: 12,
            height: 24,
            background: "#ffcb6b",
          }}
        />
      )}
      {status && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 60,
            background: "#121829",
            borderTop: "2px solid #2b3550",
            display: "flex",
            alignItems: "center",
            gap: 22,
            padding: "0 22px",
            fontFamily: FONT,
            fontSize: 22,
            fontWeight: 700,
            color: "#cfd8ea",
          }}
        >
          <span>CPU</span>
          <div
            style={{
              width: 200,
              height: 14,
              borderRadius: 7,
              background: "#2b3550",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${status.cpu}%`,
                height: "100%",
                background: status.cpu > 85 ? "#ff5a4d" : "#7ee0ff",
              }}
            />
          </div>
          <span style={{ color: status.temp > 85 ? "#ff7a6b" : "#cfd8ea" }}>
            {Math.round(status.temp)}°C
          </span>
          <svg
            width={36}
            height={36}
            viewBox="-20 -20 40 40"
            style={{ marginLeft: "auto", transform: `rotate(${status.fan}deg)` }}
          >
            {[0, 120, 240].map((a) => (
              <ellipse
                key={a}
                cx={0}
                cy={-9}
                rx={6}
                ry={10}
                fill="#7ee0ff"
                transform={`rotate(${a})`}
              />
            ))}
            <circle r={3} fill="#7ee0ff" />
          </svg>
        </div>
      )}
    </div>
  );
};

const ScreenIdle: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#15243d",
        fontFamily: MONO,
        fontSize: 30,
        color: "#8fb8ff",
        padding: 28,
      }}
    >
      &gt;{" "}
      <span style={{ opacity: Math.floor(f / 12) % 2 === 0 ? 1 : 0 }}>_</span>
    </div>
  );
};

const ErrorPanel: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: Math.max(0, f - start),
    fps,
    config: { damping: 9, stiffness: 160 },
  });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(42,12,18,0.92)",
        opacity: lerp(f, [start, start + 4], [0, 1]),
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "46%",
          transform: `translate(-50%,-50%) scale(${s})`,
          background: "#ff4d4d",
          borderRadius: 22,
          padding: "28px 40px",
          textAlign: "center",
          color: "#fff",
          fontFamily: FONT,
          boxShadow: "0 12px 30px rgba(0,0,0,0.5)",
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ fontSize: 44, fontWeight: 800 }}>Kehabisan memori</div>
        <div style={{ fontFamily: MONO, fontSize: 20, marginTop: 10, opacity: 0.85 }}>
          OutOfMemoryError: laptop tidak sanggup lagi
        </div>
      </div>
    </div>
  );
};

// ---------- Efek pendukung ----------
const Bubble: React.FC<{
  left: number;
  top: number;
  start: number;
  text: string;
  end?: number;
}> = ({ left, top, start, text, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: Math.max(0, f - start),
    fps,
    config: { damping: 10, stiffness: 200 },
  });
  const out = end === undefined ? 1 : lerp(f, [end - 6, end], [1, 0]);
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        transform: `scale(${s})`,
        transformOrigin: "10% 100%",
        opacity: out,
        background: "#fff",
        color: INK,
        fontFamily: FONT,
        fontSize: 34,
        fontWeight: 700,
        padding: "16px 26px",
        borderRadius: 28,
        boxShadow: "0 10px 24px rgba(0,0,0,0.35)",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

const Smoke: React.FC<{ from: number; count: number; ox: number; oy: number }> = ({
  from,
  count,
  ox,
  oy,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const t = f - from - i * 7;
        if (t < 0 || t > 70) return null;
        const x = ox + Math.sin(i * 1.7 + t * 0.06) * 26 + t * 0.5;
        const y = oy - t * 2.2;
        const s = 0.6 + (t / 70) * 2.2;
        const op = lerp(t, [0, 12, 70], [0, 0.6, 0]);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - 45,
              top: y - 45,
              width: 90,
              height: 90,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(236,241,248,0.95) 0%, rgba(200,208,220,0.5) 55%, rgba(200,208,220,0) 72%)",
              opacity: op,
              transform: `scale(${s})`,
            }}
          />
        );
      })}
    </>
  );
};

const DeskFront: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: DESK_TOP,
      height: 340,
      background: "#6b4a33",
    }}
  >
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 14, background: "#8d6446" }} />
  </div>
);

// ---------- Latar (memakai frame global) ----------
const Background: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{ background: "linear-gradient(180deg, #070b18 0%, #14203d 70%, #1b2a4e 100%)" }}
    >
      {STARS.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x,
            top: s.y,
            width: s.r * 2,
            height: s.r * 2,
            borderRadius: "50%",
            background: "#fff",
            opacity: 0.35 + 0.45 * Math.abs(Math.sin(f * 0.05 + i)),
          }}
        />
      ))}
      {/* jendela berisi bulan */}
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 220,
          width: 320,
          height: 280,
          background: "#0c1734",
          border: "14px solid #3b2d24",
          borderRadius: 8,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 190,
            top: 40,
            width: 70,
            height: 70,
            borderRadius: "50%",
            background: "#fff3c4",
            boxShadow: "0 0 40px rgba(255,243,196,0.5)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            height: 8,
            background: "#3b2d24",
            transform: "translateY(-4px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: "50%",
            width: 8,
            background: "#3b2d24",
            transform: "translateX(-4px)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

// ---------- ADEGAN 1: Pembuka (0–3 detik) ----------
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const yawn = f >= 44 && f < 70;
  const titleIn = spring({ frame: Math.max(0, f - 4), fps, config: { damping: 14 } });
  const titleOut = lerp(f, [78, 89], [1, 0]);

  const pose: Pose = {
    eyes: "sleepy",
    mouth: yawn ? "o" : "flat",
    lArm: 32,
    rArm: 44,
    rot: 4 * Math.sin(f * 0.1),
    dy: 5 * Math.max(0, Math.sin(f * 0.1)),
    sy: 1 + 0.03 * Math.sin(f * 0.2) + (yawn ? 0.05 : 0),
  };

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 60,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 60,
          color: "#fff",
          opacity: lerp(f, [4, 14], [0, 1]) * titleOut,
          transform: `translateY(${mix(40, 0, titleIn)}px)`,
          textShadow: "0 6px 24px rgba(0,0,0,0.6)",
        }}
      >
        Bagaimana kalau <span style={{ color: "#ffd166" }}>laptopmu</span> bisa ngoding
        sendiri?
      </div>
      <Hero pose={pose} />
      <DeskFront />
      <Laptop>
        <ScreenIdle />
      </Laptop>
      {[0, 1, 2].map((i) => {
        const t = (f + i * 25) % 75;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 860 + i * 36 + t * 0.25,
              top: 430 - t * 2.2,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 30 + i * 10,
              color: "#cfe3ff",
              opacity: lerp(t, [0, 15, 60, 75], [0, 1, 1, 0]),
            }}
          >
            Z
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- ADEGAN 2: Ngetik & kode muncul sendiri (3–7 detik) ----------
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const typing = f >= 12 && f < 50;
  const tap = typing ? Math.sin(f * 1.1) : 0;
  const relax = lerp(f, [50, 62], [0, 1]);
  const cheer = lerp(f, [62, 70], [0, 1]);
  const lArm = mix(mix(32 + 9 * tap, 140, relax), 172, cheer);
  const rArm = mix(mix(44 - 9 * tap, 140, relax), 172, cheer);
  const rot = lerp(f, [50, 62, 72], [0, -8, 0]);
  const dy = lerp(f, [62, 72, 80, 86, 92], [0, -80, 0, -40, 0]);
  const sy = lerp(f, [62, 66, 72, 78, 80, 82, 86, 88, 90, 92], [
    1, 0.9, 1.12, 1, 0.8, 1.05, 1, 0.88, 1.03, 1,
  ]);
  const sx = 1 + (1 - sy) * 0.6;
  const eyes: EyeKind = f < 12 ? "sleepy" : f < 50 ? "open" : f < 64 ? "wide" : "happy";
  const mouth: MouthKind = f < 50 ? "flat" : f < 62 ? "smile" : f < 66 ? "o" : "grin";

  const exS = spring({ frame: Math.max(0, f - 63), fps, config: { damping: 8 } });
  const exOp = lerp(f, [63, 66, 88, 92], [0, 1, 1, 0]);
  const motionOp = lerp(f, [66, 72, 84, 92], [0, 1, 1, 0]);

  const n = Math.min(TYPE_TEXT.length, Math.max(0, Math.floor((f - 14) / 1.7)));
  const chatOp = lerp(f, [50, 56], [1, 0]);
  const codeOp = lerp(f, [52, 60], [0, 1]);

  const pose: Pose = { eyes, mouth, lArm, rArm, rot, dy, sy, sx };

  return (
    <AbsoluteFill>
      <Hero pose={pose} />
      <DeskFront />
      <Laptop>
        <div style={{ position: "absolute", inset: 0, background: "#f2f5fb", opacity: chatOp }}>
          <div
            style={{
              height: 64,
              background: "#3d5afe",
              color: "#fff",
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 26,
              display: "flex",
              alignItems: "center",
              padding: "0 24px",
            }}
          >
            Asisten AI
          </div>
          <div
            style={{
              position: "absolute",
              left: 24,
              right: 24,
              top: 250,
              height: 70,
              borderRadius: 16,
              border: "3px solid #c8d0e0",
              background: "#fff",
              display: "flex",
              alignItems: "center",
              padding: "0 20px",
              fontFamily: FONT,
              fontSize: 34,
              color: "#1d2433",
            }}
          >
            {TYPE_TEXT.slice(0, n)}
            <span
              style={{
                width: 3,
                height: 36,
                background: "#3d5afe",
                marginLeft: 2,
                opacity: n < TYPE_TEXT.length && Math.floor(f / 8) % 2 === 0 ? 1 : 0,
              }}
            />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, opacity: codeOp }}>
          <CodeScreen codeStart={60} />
        </div>
      </Laptop>

      {/* tanda seru kaget/senang */}
      <div
        style={{
          position: "absolute",
          left: 700,
          top: 350,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 110,
          color: "#ffd166",
          textShadow: "0 6px 0 #0d2a33",
          opacity: exOp,
          transform: `scale(${exS})`,
        }}
      >
        !
      </div>
      {/* garis gerak saat melompat */}
      {[
        [500, 500, 130],
        [470, 575, 160],
        [510, 650, 110],
      ].map(([x, y, w], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: w,
            height: 8,
            borderRadius: 4,
            background: "#fff",
            opacity: motionOp,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// ---------- ADEGAN 3: Panas, berasap, panik (7–11 detik) ----------
const Scene3: React.FC = () => {
  const f = useCurrentFrame();

  const shake = f < 6 ? 0 : lerp(f, [6, 40, 119], [0, 5, 14]) * Math.sin(f * 2.7);
  const glow = lerp(f, [0, 60, 119], [0, 38, 60]);
  const tint = lerp(f, [0, 60, 119], [0, 0.22, 0.38]);
  const status: Status = {
    cpu: lerp(f, [0, 60], [38, 98]),
    temp: lerp(f, [0, 119], [62, 104]),
    fan: 0.03 * f * f + 8 * f,
  };

  // Panik -> mengipasi laptop
  const k = lerp(f, [40, 50], [0, 1]);
  const k2 = lerp(f, [88, 96], [0, 1]);
  const pL = 165 + 20 * Math.sin(f * 0.9);
  const pR = 165 + 20 * Math.sin(f * 0.9 + Math.PI);
  const fL = 60 + 10 * Math.sin(f * 0.55);
  const fR = 95 + 35 * Math.sin(f * 0.55);
  const lArm = mix(mix(pL, fL, k), 30, k2);
  const rArm = mix(mix(pR, fR, k), 60, k2);

  const pose: Pose = {
    eyes: f < 42 ? "wide" : f < 100 ? "open" : "sleepy",
    mouth: f < 42 ? "o" : f < 100 ? "wavy" : "flat",
    lArm,
    rArm,
    dx: f < 42 ? 4 * Math.sin(f * 2.3) : 0,
    sweat: true,
  };

  // Es batu jatuh di atas laptop
  const cubeTop = lerp(f, [92, 104, 108, 112], [150, 262, 252, 262]);
  const cubeOp = lerp(f, [90, 92], [0, 1]);

  return (
    <AbsoluteFill>
      <Hero pose={pose} />
      <DeskFront />
      <Laptop shake={shake} glow={glow} tint={tint}>
        <CodeScreen codeStart={-100} status={status} />
      </Laptop>
      <Smoke from={18} count={9} ox={1340} oy={300} />
      <Smoke from={100} count={5} ox={1340} oy={300} />

      <div
        style={{
          position: "absolute",
          left: 1315,
          top: cubeTop,
          width: 50,
          height: 50,
          borderRadius: 10,
          background: "rgba(190,240,255,0.9)",
          border: "3px solid #fff",
          boxShadow: "0 6px 14px rgba(0,0,0,0.35)",
          opacity: cubeOp,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 1400,
          top: 220,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 38,
          color: "#e6f7ff",
          opacity: lerp(f, [104, 110, 118], [0, 1, 1]),
        }}
      >
        Tsssss...
      </div>
      <Bubble left={430} top={230} start={6} end={56} text="Panas! Panas!" />
    </AbsoluteFill>
  );
};

// ---------- ADEGAN 4: Kehabisan memori + punchline (11–15 detik) ----------
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const shockK = lerp(f, [10, 18], [0, 1]);
  const drop = lerp(f, [30, 44], [0, 1]);
  const lArm = mix(mix(30, 172, shockK), 70, drop);
  const rArm = mix(mix(60, 172, shockK), 70, drop);
  const dy = lerp(f, [10, 16, 24], [0, -36, 0]) + lerp(f, [24, 56], [0, -18]);
  const rot = interpolate(f, [24, 56], [0, -75], {
    ...CL,
    easing: Easing.in(Easing.quad),
  });

  const pose: Pose = {
    eyes: f < 44 ? "wide" : "x",
    mouth: f < 44 ? "o" : "wavy",
    lArm,
    rArm,
    rot,
    dy,
    sweat: f > 30,
  };

  const titleIn = spring({ frame: Math.max(0, f - 78), fps, config: { damping: 12 } });

  return (
    <AbsoluteFill>
      <Hero pose={pose} />
      <DeskFront />
      <Laptop glow={lerp(f, [0, 40], [50, 0])} tint={lerp(f, [0, 40], [0.25, 0.08])}>
        <CodeScreen codeStart={-100} status={{ cpu: 98, temp: 104, fan: 1377 }} />
        <ErrorPanel start={12} />
      </Laptop>
      <Smoke from={0} count={6} ox={1340} oy={300} />

      <Bubble
        left={380}
        top={200}
        start={40}
        text="Yah... jadi aku lagi yang harus ngoding?!"
      />

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 840,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 84,
          color: "#ffd166",
          textShadow: "0 6px 0 #0d2a33",
          opacity: lerp(f, [78, 92], [0, 1]),
          transform: `translateY(${mix(30, 0, titleIn)}px)`,
        }}
      >
        Bersambung...
      </div>
    </AbsoluteFill>
  );
};

// ---------- Komposisi utama ----------
const FadeOut: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000", opacity: lerp(f, [420, 449], [0, 1]) }} />
  );
};

export const WhatIf: React.FC = () => {
  return (
    <AbsoluteFill style={{ fontFamily: FONT, overflow: "hidden", background: "#070b18" }}>
      <Background />
      <Sequence from={0} durationInFrames={90}>
        <Scene1 />
      </Sequence>
      <Sequence from={90} durationInFrames={120}>
        <Scene2 />
      </Sequence>
      <Sequence from={210} durationInFrames={120}>
        <Scene3 />
      </Sequence>
      <Sequence from={330} durationInFrames={120}>
        <Scene4 />
      </Sequence>
      <FadeOut />
    </AbsoluteFill>
  );
};
