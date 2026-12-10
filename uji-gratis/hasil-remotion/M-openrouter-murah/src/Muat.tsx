import React from "react";
import {
  AbsoluteFill,
  Composition,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const FPS = 30;
const DURATION = 15 * FPS; // 450 frames

// ---- Layout constants (shared between laptop & falling blocks) ----
const PX_PER_GB = 12;
const LAPTOP = { left: 330, top: 250, w: 920, h: 560, border: 14 };
const VRAM = { left: 80, w: 210, gb: 4, color: "#34d399" };
const RAM = { left: 470, w: 280, gb: 16, color: "#60a5fa" };
const CONT_BOTTOM = 40;

const INNER_H = LAPTOP.h - 2 * LAPTOP.border;
const rimY = (gb: number) =>
  LAPTOP.top + LAPTOP.border + (INNER_H - CONT_BOTTOM - gb * PX_PER_GB);
const VRAM_RIM_Y = rimY(VRAM.gb);
const RAM_RIM_Y = rimY(RAM.gb);
const vramCx = LAPTOP.left + LAPTOP.border + VRAM.left + VRAM.w / 2;
const ramCx = LAPTOP.left + LAPTOP.border + RAM.left + RAM.w / 2;

const clampCfg = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const FONT = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

// ---- Background ----
const Background: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1300px 900px at 50% 28%, #1b2440 0%, #0b1020 58%, #070a14 100%)",
      }}
    />
  );
};

// ---- Scene 1: title ----
const Title: React.FC = () => {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, 25, 320, 345], [0, 1, 1, 0], clampCfg);
  const y = interpolate(f, [0, 25], [30, 0], clampCfg);
  return (
    <div
      style={{
        position: "absolute",
        top: 62,
        left: 0,
        width: "100%",
        textAlign: "center",
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          fontSize: 60,
          fontWeight: 800,
          color: "#f8fafc",
          fontFamily: FONT,
        }}
      >
        Kenapa model AI besar tidak muat di laptopku?
      </div>
    </div>
  );
};

// ---- Memory container (open-top box, fill can rise above the rim) ----
const MemContainer: React.FC<{
  cfg: typeof VRAM;
  label: string;
  fill: number;
}> = ({ cfg, label, fill }) => {
  const h = cfg.gb * PX_PER_GB;
  return (
    <div
      style={{
        position: "absolute",
        left: cfg.left,
        bottom: CONT_BOTTOM,
        width: cfg.w,
        height: h,
      }}
    >
      {/* fill (anchored to bottom, may exceed the container = overflow) */}
      <div
        style={{
          position: "absolute",
          left: 7,
          right: 7,
          bottom: 7,
          height: Math.max(fill, 0),
          background: cfg.color,
          opacity: 0.85,
          borderRadius: "0 0 8px 8px",
        }}
      />
      {/* walls: open top */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          border: `7px solid ${cfg.color}`,
          borderTop: "none",
          borderRadius: "0 0 16px 16px",
          background: "rgba(255,255,255,0.04)",
        }}
      />
      {/* rim */}
      <div
        style={{
          position: "absolute",
          top: -4,
          left: -7,
          right: -7,
          height: 8,
          borderRadius: 4,
          background: cfg.color,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -46,
          width: "100%",
          textAlign: "center",
          fontSize: 26,
          fontWeight: 700,
          color: cfg.color,
          fontFamily: FONT,
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </div>
    </div>
  );
};

// ---- Laptop with the two containers (persistent through scenes 1-3) ----
const Laptop: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f - 12, fps, config: { damping: 12, mass: 0.9 } });
  const shake = interpolate(f, [242, 252, 300, 314], [0, 1, 1, 0], clampCfg);
  const dx = Math.sin(f * 1.9) * 9 * shake;
  const dy = Math.abs(Math.cos(f * 3.1)) * 5 * shake;
  const opacity = interpolate(f, [330, 358], [1, 0], clampCfg);

  // fill levels (px). Scene 2: model 4B -> 29% in VRAM, 71% in RAM.
  // Scene 3: model 30B -> both overflow past the rim.
  const vramFill =
    interpolate(f, [118, 135], [0, 0.29 * 3.3 * PX_PER_GB], clampCfg) +
    interpolate(f, [238, 266], [0, 105], clampCfg);
  const ramFill =
    interpolate(f, [150, 168], [0, 0.71 * 3.3 * PX_PER_GB], clampCfg) +
    interpolate(f, [246, 276], [0, 300], clampCfg);

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: LAPTOP.left,
          top: LAPTOP.top,
          transform: `translate(${dx}px, ${dy}px) scale(${0.85 + 0.15 * pop})`,
          transformOrigin: "center bottom",
        }}
      >
        <div
          style={{
            position: "relative",
            width: LAPTOP.w,
            height: LAPTOP.h,
            background: "#0d1526",
            border: `${LAPTOP.border}px solid #4b5a72`,
            borderRadius: 28,
            boxShadow: "0 30px 60px rgba(0,0,0,0.5)",
          }}
        >
          {/* webcam dot */}
          <div
            style={{
              position: "absolute",
              top: 8,
              left: "50%",
              marginLeft: -5,
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: "#1e293b",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 22,
              width: "100%",
              textAlign: "center",
              fontSize: 24,
              fontWeight: 600,
              color: "#64748b",
              fontFamily: FONT,
            }}
          >
            Laptop-ku
          </div>
          <MemContainer cfg={VRAM} label="VRAM 4 GB" fill={vramFill} />
          <MemContainer cfg={RAM} label="RAM 16 GB" fill={ramFill} />
        </div>
        {/* hinge / base */}
        <div
          style={{
            width: LAPTOP.w + 180,
            height: 26,
            marginLeft: -90,
            background: "linear-gradient(#64748b,#334155)",
            borderRadius: "0 0 18px 18px",
            marginTop: -2,
          }}
        />
        <div
          style={{
            width: 160,
            height: 10,
            margin: "0 auto",
            background: "#1e293b",
            borderRadius: "0 0 10px 10px",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

// ---- Model block (proportional to its size in GB) ----
const Block: React.FC<{
  w: number;
  h: number;
  label: React.ReactNode;
  fontSize: number;
}> = ({ w, h, label, fontSize }) => {
  return (
    <div
      style={{
        width: w,
        height: h,
        background: "linear-gradient(160deg,#fcd34d,#f59e0b)",
        border: "3px solid #b45309",
        borderRadius: 10,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          color: "#7c2d12",
          fontWeight: 800,
          fontSize,
          fontFamily: FONT,
          textAlign: "center",
          padding: 6,
          lineHeight: 1.2,
        }}
      >
        {label}
      </div>
    </div>
  );
};

// ---- Scene 2: model 4B falls, 29% fits VRAM, 71% spills into RAM ----
const Block4B: React.FC = () => {
  const f = useCurrentFrame(); // sequence starts at global frame 90
  const { fps } = useVideoConfig();
  const W = 170;
  const H = 3.3 * PX_PER_GB; // ~40 px, proportional to 3,3 GB
  const fall = spring({ frame: f - 2, fps, config: { damping: 13, mass: 1.1 } });
  const landY = VRAM_RIM_Y + 12 - H; // lower ~29% sits inside the VRAM

  const split = interpolate(f, [45, 62], [0, 1], clampCfg);
  const sinkTop = interpolate(f, [62, 80], [0, 1], clampCfg);
  const fadeAll = interpolate(f, [100, 120], [1, 0], clampCfg);

  // whole block before the split
  const wholeY = interpolate(fall, [0, 1], [landY - 620, landY]);
  // top part (71%) arcs over to the RAM
  const topH = H * 0.71;
  const topX = interpolate(split, [0, 1], [vramCx - W / 2, ramCx - W / 2]);
  const topY =
    interpolate(split, [0, 1], [landY, RAM_RIM_Y + 6 - topH]) -
    Math.sin(Math.PI * split) * 130 +
    sinkTop * 22;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* whole block */}
      <div
        style={{
          position: "absolute",
          left: vramCx - W / 2,
          top: wholeY,
          opacity: fadeAll * (1 - split),
        }}
      >
        <Block
          w={W}
          h={H}
          fontSize={19}
          label={"Model 4B (3,3 GB)"}
        />
      </div>
      {/* bottom 29%: stays in the VRAM, then gets absorbed */}
      <div
        style={{
          position: "absolute",
          left: vramCx - W / 2,
          top: landY + (H - H * 0.29),
          opacity: fadeAll * split * (1 - sinkTop),
          overflow: "hidden",
        }}
      >
        <Block w={W} h={H * 0.29} fontSize={12} label="" />
      </div>
      {/* top 71%: spills over to the RAM */}
      <div
        style={{
          position: "absolute",
          left: topX,
          top: topY,
          opacity: fadeAll * split * (1 - sinkTop),
        }}
      >
        <Block w={W} h={topH} fontSize={12} label="" />
      </div>
    </AbsoluteFill>
  );
};

// ---- Scene 2 overlay: split label + speedometer ----
const GpuCpuPill: React.FC = () => {
  const f = useCurrentFrame();
  const appear = interpolate(f, [0, 10], [0, 1], clampCfg);
  const out = interpolate(f, [70, 88], [1, 0], clampCfg);
  const y = interpolate(f, [0, 10], [24, 0], clampCfg);
  return (
    <div
      style={{
        position: "absolute",
        left: 580,
        top: 892,
        opacity: appear * out,
        transform: `translateY(${y}px)`,
        padding: "14px 34px",
        borderRadius: 999,
        background: "rgba(15,23,42,0.85)",
        border: "2px solid #334155",
        fontSize: 38,
        fontWeight: 800,
        fontFamily: FONT,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ color: VRAM.color }}>29% GPU</span>
      <span style={{ color: "#94a3b8" }}> / </span>
      <span style={{ color: RAM.color }}>71% CPU</span>
    </div>
  );
};

const Speedometer: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const appear = interpolate(f, [0, 10], [0, 1], clampCfg);
  const out = interpolate(f, [70, 88], [1, 0], clampCfg);
  const needle = spring({ frame: f - 8, fps, config: { damping: 10, mass: 1.2 } });
  const angle = interpolate(needle, [0, 1], [-98, -38]);
  const speed = Math.round(interpolate(f, [8, 32], [0, 9], clampCfg));
  return (
    <div
      style={{
        position: "absolute",
        left: 1350,
        top: 400,
        width: 440,
        opacity: appear * out,
        textAlign: "center",
      }}
    >
      <svg width={440} height={250} viewBox="0 0 420 240">
        <defs>
          <linearGradient id="speedoGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#34d399" />
            <stop offset="0.5" stopColor="#fbbf24" />
            <stop offset="1" stopColor="#ef4444" />
          </linearGradient>
        </defs>
        <path
          d="M 60 200 A 150 150 0 0 1 360 200"
          stroke="#334155"
          strokeWidth={28}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M 60 200 A 150 150 0 0 1 360 200"
          stroke="url(#speedoGrad)"
          strokeWidth={14}
          fill="none"
          strokeLinecap="round"
        />
        {[-90, -60, -30, 0, 30, 60, 90].map((a) => {
          const r = (a * Math.PI) / 180;
          const x1 = 210 + 118 * Math.sin(r);
          const y1 = 200 - 118 * Math.cos(r);
          const x2 = 210 + 134 * Math.sin(r);
          const y2 = 200 - 134 * Math.cos(r);
          return (
            <line
              key={a}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#64748b"
              strokeWidth={4}
              strokeLinecap="round"
            />
          );
        })}
        <g transform={`rotate(${angle} 210 200)`}>
          <line
            x1={210}
            y1={200}
            x2={210}
            y2={78}
            stroke="#f8fafc"
            strokeWidth={8}
            strokeLinecap="round"
          />
        </g>
        <circle cx={210} cy={200} r={14} fill="#f8fafc" />
      </svg>
      <div
        style={{
          marginTop: -28,
          fontSize: 22,
          fontWeight: 600,
          color: "#94a3b8",
          fontFamily: FONT,
        }}
      >
        kecepatan generate
      </div>
      <div
        style={{
          marginTop: 4,
          fontSize: 46,
          fontWeight: 800,
          color: "#fbbf24",
          fontFamily: FONT,
        }}
      >
        ±{speed} token/detik
      </div>
    </div>
  );
};

const Scene2Overlay: React.FC = () => {
  return (
    <>
      <GpuCpuPill />
      <Speedometer />
    </>
  );
};

// ---- Scene 3: model 30B falls, everything overflows ----
const Block25B: React.FC = () => {
  const f = useCurrentFrame(); // sequence starts at global frame 210
  const { fps } = useVideoConfig();
  const W = 250;
  const H = 25 * PX_PER_GB; // 300 px — clearly much bigger than 3,3 GB
  const fall = spring({ frame: f - 2, fps, config: { damping: 12, mass: 1.6 } });
  const landY = VRAM_RIM_Y + 24 - H;
  const y = interpolate(fall, [0, 1], [landY - 780, landY]);
  const squish = interpolate(f, [24, 27, 31], [1, 0.9, 1], clampCfg);
  const fade = interpolate(f, [106, 122], [1, 0], clampCfg);
  return (
    <div
      style={{
        position: "absolute",
        left: vramCx - W / 2,
        top: y,
        opacity: fade,
        transform: `scaleY(${squish})`,
        transformOrigin: "bottom center",
      }}
    >
      <Block
        w={W}
        h={H}
        fontSize={34}
        label={
          <>
            Model 30B
            <br />
            (25 GB)
          </>
        }
      />
    </div>
  );
};

// droplets spilling over the container rims
const Droplets: React.FC = () => {
  const f = useCurrentFrame();
  const spots = [
    { x: vramCx - VRAM.w / 2 - 8, y: VRAM_RIM_Y, c: VRAM.color, dir: -1 },
    { x: vramCx + VRAM.w / 2 + 8, y: VRAM_RIM_Y, c: VRAM.color, dir: 1 },
    { x: ramCx - RAM.w / 2 - 8, y: RAM_RIM_Y, c: RAM.color, dir: -1 },
    { x: ramCx + RAM.w / 2 + 8, y: RAM_RIM_Y, c: RAM.color, dir: 1 },
  ];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {spots.map((s, i) =>
        [0, 1].map((k) => {
          const start = 34 + i * 5 + k * 13;
          if (f < start) {
            return null;
          }
          const t = ((f - start) % 26) / 26;
          const x = s.x + s.dir * (8 + t * 46);
          const y = s.y - 70 * t + 240 * t * t;
          return (
            <div
              key={`${i}-${k}`}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: 12,
                height: 12,
                borderRadius: "50%",
                background: s.c,
                opacity: 1 - t,
              }}
            />
          );
        })
      )}
    </AbsoluteFill>
  );
};

const FailMark: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f - 4, fps, config: { damping: 11 } });
  const fade = interpolate(f, [55, 68], [1, 0], clampCfg);
  return (
    <div
      style={{
        position: "absolute",
        left: 1330,
        top: 360,
        width: 420,
        textAlign: "center",
        opacity: fade,
        transform: `scale(${pop})`,
      }}
    >
      <svg width={180} height={180} viewBox="0 0 180 180">
        <line
          x1={30}
          y1={30}
          x2={150}
          y2={150}
          stroke="#ef4444"
          strokeWidth={22}
          strokeLinecap="round"
        />
        <line
          x1={150}
          y1={30}
          x2={30}
          y2={150}
          stroke="#ef4444"
          strokeWidth={22}
          strokeLinecap="round"
        />
      </svg>
      <div
        style={{
          marginTop: 6,
          fontSize: 46,
          fontWeight: 800,
          color: "#f87171",
          fontFamily: FONT,
          whiteSpace: "nowrap",
        }}
      >
        Kehabisan memori
      </div>
    </div>
  );
};

// ---- Scene 4: the cloud handles the big model with ease ----
const CloudScene: React.FC = () => {
  const f = useCurrentFrame(); // sequence starts at global frame 330
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f - 2, fps, config: { damping: 12 } });
  const bob = Math.sin(f / 9) * 10;
  const bump = f > 42 ? Math.max(0, 1 - Math.abs(f - 44) / 8) : 0;
  const scale = (0.7 + 0.3 * pop) * (1 + 0.07 * bump);
  const opacity = interpolate(f, [0, 14], [0, 1], clampCfg);

  // mini 30B block flies from the laptop into the cloud
  const t = interpolate(f, [12, 42], [0, 1], clampCfg);
  const miniX = interpolate(t, [0, 1], [vramCx - 1170, 1400 - 1170]);
  const miniY = interpolate(t, [0, 1], [600 - 240, 330 - 240]);
  const miniScale = 0.5 - 0.28 * t;
  const miniOpacity = interpolate(f, [12, 20], [0, 1], clampCfg);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 1170,
          top: 240,
          opacity,
          transform: `translateY(${bob}px) scale(${scale})`,
          transformOrigin: "center center",
        }}
      >
        {/* the mini block sits behind the cloud text, held on top */}
        <div
          style={{
            position: "absolute",
            left: miniX,
            top: miniY,
            opacity: miniOpacity,
            transform: `translate(-50%, -50%) scale(${miniScale})`,
          }}
        >
          <Block
            w={250}
            h={300}
            fontSize={34}
            label={
              <>
                Model 30B
                <br />
                (25 GB)
              </>
            }
          />
        </div>
        <svg width={460} height={260} viewBox="0 0 460 260">
          <g fill="#e5edf5">
            <ellipse cx={140} cy={190} rx={110} ry={62} />
            <ellipse cx={250} cy={150} rx={130} ry={80} />
            <ellipse cx={350} cy={195} rx={100} ry={58} />
            <rect x={60} y={170} width={340} height={80} rx={40} />
          </g>
          <text
            x={230}
            y={222}
            textAnchor="middle"
            fontSize={46}
            fontWeight={800}
            fill="#0b1020"
            fontFamily={FONT}
          >
            Cloud
          </text>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const ClosingText: React.FC = () => {
  const f = useCurrentFrame(); // sequence starts at global frame 378
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f - 2, fps, config: { damping: 14 } });
  return (
    <div
      style={{
        position: "absolute",
        top: 760,
        left: 0,
        width: "100%",
        textAlign: "center",
        opacity: Math.min(1, pop * 1.2),
        transform: `translateY(${(1 - pop) * 40}px)`,
      }}
    >
      <span
        style={{
          fontSize: 56,
          fontWeight: 800,
          color: "#f8fafc",
          fontFamily: FONT,
        }}
      >
        Model besar?{" "}
        <span style={{ color: "#34d399" }}>Jalankan di cloud,</span>{" "}
        <span style={{ color: "#60a5fa" }}>atau pilih yang kecil.</span>
      </span>
    </div>
  );
};

// ---- fade to black ----
const FadeOut: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [408, 442], [0, 1], clampCfg);
  return (
    <AbsoluteFill
      style={{ backgroundColor: "#000", opacity: o, pointerEvents: "none" }}
    />
  );
};

// ---- main composition ----
export const Muat: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#070a14" }}>
      <Sequence durationInFrames={DURATION}>
        <Background />
      </Sequence>
      <Sequence durationInFrames={DURATION}>
        <Title />
      </Sequence>
      <Sequence durationInFrames={DURATION}>
        <Laptop />
      </Sequence>

      {/* Scene 2: 3s-7s */}
      <Sequence from={90} durationInFrames={125}>
        <Block4B />
      </Sequence>
      <Sequence from={145} durationInFrames={92}>
        <Scene2Overlay />
      </Sequence>

      {/* Scene 3: 7s-11s */}
      <Sequence from={210} durationInFrames={125}>
        <Block25B />
        <Droplets />
        <Sequence from={52} durationInFrames={68}>
          <FailMark />
        </Sequence>
      </Sequence>

      {/* Scene 4: 11s-15s */}
      <Sequence from={330} durationInFrames={120}>
        <CloudScene />
      </Sequence>
      <Sequence from={378} durationInFrames={72}>
        <ClosingText />
      </Sequence>

      <Sequence durationInFrames={DURATION}>
        <FadeOut />
      </Sequence>
    </AbsoluteFill>
  );
};

export const MuatComposition: React.FC = () => {
  return (
    <Composition
      id="Muat"
      component={Muat}
      durationInFrames={DURATION}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
};
