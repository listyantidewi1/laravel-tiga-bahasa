import React, { useId } from "react";
import { C, DESK_TOP, jitter, stretch } from "./helpers";

/**
 * OYEN — kucing oranye pelajar SMK. Satu-satunya komponen tokoh utama,
 * dipakai di semua adegan supaya bentuknya selalu konsisten.
 * Semua bagian tubuh digerakkan lewat props.
 */

export type Expression =
  | "sleepy"
  | "neutral"
  | "happy"
  | "shock"
  | "panic"
  | "dizzy"
  | "smug"
  | "deadpan"
  | "determined";

type EyeType = "open" | "happy" | "spiral";
type MouthType =
  | "cat"
  | "grin"
  | "o"
  | "grimace"
  | "flat"
  | "smirk"
  | "sleepy"
  | "wavy";

const FACE: Record<
  Expression,
  {
    eye: EyeType;
    eyeScale: number;
    pupil: number;
    lid: number;
    brow: number;
    browY: number;
    mouth: MouthType;
  }
> = {
  sleepy: { eye: "open", eyeScale: 1, pupil: 12, lid: 0.62, brow: -6, browY: 8, mouth: "sleepy" },
  neutral: { eye: "open", eyeScale: 1, pupil: 14, lid: 0, brow: 0, browY: 0, mouth: "cat" },
  happy: { eye: "happy", eyeScale: 1, pupil: 14, lid: 0, brow: -10, browY: -12, mouth: "grin" },
  shock: { eye: "open", eyeScale: 1.32, pupil: 7, lid: 0, brow: -12, browY: -28, mouth: "o" },
  panic: { eye: "open", eyeScale: 1.22, pupil: 8, lid: 0, brow: -24, browY: -14, mouth: "grimace" },
  dizzy: { eye: "spiral", eyeScale: 1, pupil: 0, lid: 0, brow: -10, browY: -6, mouth: "wavy" },
  smug: { eye: "open", eyeScale: 1, pupil: 13, lid: 0.48, brow: 8, browY: 0, mouth: "smirk" },
  deadpan: { eye: "open", eyeScale: 1, pupil: 8, lid: 0.42, brow: 0, browY: 6, mouth: "flat" },
  determined: { eye: "open", eyeScale: 1.05, pupil: 13, lid: 0.22, brow: 20, browY: 2, mouth: "smirk" },
};

// posisi dasar tokoh di dunia (1920x1080). SVG lokal 400x500 diskalakan 1.2x
const BASE_LEFT = 380;
const BASE_TOP = 250;
const SCALE = 1.2;

const Eye: React.FC<{
  cx: number;
  cy: number;
  side: 1 | -1;
  type: EyeType;
  scale: number;
  pupil: number;
  lid: number;
  lookX: number;
  lookY: number;
  spin: number;
  jx: number;
  jy: number;
  clipId: string;
}> = ({ cx, cy, side, type, scale, pupil, lid, lookX, lookY, spin, jx, jy, clipId }) => {
  if (type === "happy") {
    return (
      <path
        d={`M ${cx - 28} ${cy + 10} Q ${cx} ${cy - 32} ${cx + 28} ${cy + 10}`}
        stroke={C.outline}
        strokeWidth={10}
        fill="none"
        strokeLinecap="round"
      />
    );
  }
  if (type === "spiral") {
    const pts: string[] = [];
    for (let i = 0; i <= 70; i++) {
      const t = i / 70;
      const a = t * Math.PI * 2 * 3 + spin * side;
      const r = 2 + t * 27;
      pts.push(`${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`);
    }
    return (
      <g>
        <circle cx={cx} cy={cy} r={33} fill="white" stroke={C.outline} strokeWidth={5} />
        <path d={`M ${pts.join(" L ")}`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    );
  }

  const rx = 30 * scale;
  const ry = 34 * scale;
  if (lid >= 0.96) {
    // mata terpejam
    return (
      <path
        d={`M ${cx - rx} ${cy + 4} Q ${cx} ${cy + 18} ${cx + rx} ${cy + 4}`}
        stroke={C.outline}
        strokeWidth={8}
        fill="none"
        strokeLinecap="round"
      />
    );
  }
  const lidY = cy - ry + lid * 2 * ry;
  const half = rx * Math.sqrt(Math.max(0, 1 - ((lidY - cy) / ry) ** 2));
  const px = cx + lookX * (rx - pupil - 5) + jx;
  const py = cy + lookY * (ry - pupil - 5) + jy;
  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
        </clipPath>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="white" />
      <g clipPath={`url(#${clipId})`}>
        <circle cx={px} cy={py} r={pupil} fill={C.ink} />
        <circle cx={px - pupil * 0.35} cy={py - pupil * 0.4} r={Math.max(2, pupil * 0.35)} fill="white" />
        {lid > 0 ? (
          <rect x={cx - rx - 2} y={cy - ry - 2} width={rx * 2 + 4} height={lid * 2 * ry + 2} fill={C.fur} />
        ) : null}
      </g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={C.outline} strokeWidth={5} />
      {lid > 0.03 ? (
        <line x1={cx - half} y1={lidY} x2={cx + half} y2={lidY} stroke={C.outline} strokeWidth={6} strokeLinecap="round" />
      ) : null}
    </g>
  );
};

const Mouth: React.FC<{ type: MouthType; open: number; jx: number }> = ({ type, open, jx }) => {
  const s = { stroke: C.outline, strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (type) {
    case "cat":
      return <path d="M 200 214 L 200 228 M 172 226 Q 186 242 200 228 Q 214 242 228 226" fill="none" {...s} />;
    case "grin": {
      const b = 230 + 70 * open;
      return (
        <g>
          <path d={`M 150 230 Q 200 ${b} 250 230 Z`} fill={C.mouth} {...s} />
          <path d="M 162 232 L 238 232 L 233 241 L 167 241 Z" fill="white" />
          <ellipse cx={200} cy={230 + 25 * open} rx={22} ry={9 * open} fill={C.tongue} />
          <path d={`M 150 230 Q 200 ${b} 250 230 Z`} fill="none" {...s} />
        </g>
      );
    }
    case "o":
      return <ellipse cx={200} cy={250} rx={20 * open} ry={28 * open} fill={C.mouth} {...s} />;
    case "grimace": {
      const h = 38 * open;
      return (
        <g transform={`translate(${jx} 0)`}>
          <rect x={152} y={228} width={96} height={h} rx={14} fill="white" {...s} />
          <path
            d={`M 152 ${228 + h / 2} L 248 ${228 + h / 2} M 176 228 L 176 ${228 + h} M 200 228 L 200 ${228 + h} M 224 228 L 224 ${228 + h}`}
            {...s}
            strokeWidth={4}
          />
        </g>
      );
    }
    case "flat":
      return <path d="M 178 238 L 222 238" {...s} />;
    case "smirk":
      return <path d="M 170 234 Q 205 250 234 220" fill="none" {...s} />;
    case "sleepy":
      return (
        <g>
          <ellipse cx={205} cy={240} rx={10} ry={12 * open} fill={C.mouth} {...s} strokeWidth={4} />
          <path d="M 213 248 Q 216 262 214 272 Q 210 280 215 284" stroke="#aee3ff" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      );
    case "wavy":
      return <path d="M 166 238 Q 177 226 188 238 T 210 238 T 232 238" fill="none" {...s} />;
    default:
      return null;
  }
};

const Arm: React.FC<{ x: number; y: number; angle: number; len: number; item?: React.ReactNode }> = ({
  x,
  y,
  angle,
  len,
  item,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <line x1={0} y1={0} x2={0} y2={len} stroke={C.outline} strokeWidth={44} strokeLinecap="round" />
    <line x1={0} y1={0} x2={0} y2={len} stroke={C.fur} strokeWidth={33} strokeLinecap="round" />
    <line x1={-15} y1={len * 0.45} x2={15} y2={len * 0.45} stroke={C.furDark} strokeWidth={6} strokeLinecap="round" />
    {item ? <g transform={`translate(0 ${len})`}>{item}</g> : null}
    <circle cx={0} cy={len} r={25} fill={C.cream} stroke={C.outline} strokeWidth={5} />
    <path d={`M -8 ${len + 12} L -8 ${len + 22} M 8 ${len + 12} L 8 ${len + 22}`} stroke={C.outline} strokeWidth={3} strokeLinecap="round" />
  </g>
);

export type OyenProps = {
  frame: number;
  expression: Expression;
  x?: number;
  y?: number;
  squash?: number; // 1 normal, >1 meregang tinggi, <1 gepeng
  lean?: number; // derajat, seluruh badan
  headTilt?: number;
  headBob?: number;
  blink?: number; // 0..1
  lid?: number; // override kelopak mata
  lookX?: number; // -1..1
  lookY?: number;
  armL?: number; // derajat (0 = menggantung ke bawah)
  armR?: number;
  armLenL?: number;
  armLenR?: number;
  armsBehindHead?: boolean;
  leftItem?: React.ReactNode;
  rightItem?: React.ReactNode;
  tail?: number;
  earDroop?: number;
  bubble?: number; // gelembung ingus 0..1
  sunglasses?: number; // 0 tidak ada .. 1 terpasang
  sweat?: number;
  blush?: number;
  mouthOpen?: number;
  shake?: number; // getaran panik
};

export const Oyen: React.FC<OyenProps> = (p) => {
  const id = useId().replace(/:/g, "");
  const face = FACE[p.expression];
  const f = p.frame;
  const x = p.x ?? 0;
  const y = p.y ?? 0;
  const { sx, sy } = stretch(p.squash ?? 1);
  const sh = jitter(f, "oyen", p.shake ?? 0);
  const pj = p.expression === "panic" || p.expression === "shock" ? jitter(f, "pupil", 2) : { x: 0, y: 0 };
  const lid = Math.max(p.lid ?? face.lid, p.blink ?? 0);
  const lookX = p.lookX ?? 0;
  const lookY = p.lookY ?? 0;
  const mouthOpen = p.mouthOpen ?? 1;
  const earDroop = p.earDroop ?? 0;
  const sunglasses = Math.min(1, p.sunglasses ?? 0); // jangan sampai turun melewati mata
  const sweat = p.sweat ?? 0;
  const bubble = p.bubble ?? 0;

  // potong badan tepat di garis meja (lengan tidak dipotong)
  const clipLocalY = 500 - (BASE_TOP + y + 600 - DESK_TOP) / (SCALE * sy);
  const rot = `rotate(${p.lean ?? 0} 200 ${Math.min(clipLocalY, 500)})`;

  const arms = (
    <g>
      <Arm x={112} y={340} angle={p.armL ?? 15} len={p.armLenL ?? 150} item={p.leftItem} />
      <Arm x={288} y={340} angle={p.armR ?? -15} len={p.armLenR ?? 150} item={p.rightItem} />
    </g>
  );

  const eyeProps = {
    type: face.eye,
    scale: face.eyeScale,
    pupil: face.pupil,
    lid,
    lookX,
    lookY,
    spin: f * 0.35,
    jx: pj.x,
    jy: pj.y,
  };

  return (
    <div
      style={{
        position: "absolute",
        left: BASE_LEFT + x + sh.x,
        top: BASE_TOP + y + sh.y,
        width: 400 * SCALE,
        height: 500 * SCALE,
        transform: `scale(${sx}, ${sy})`,
        transformOrigin: "50% 100%",
      }}
    >
      <svg viewBox="0 0 400 500" width={400 * SCALE} height={500 * SCALE} style={{ overflow: "visible" }}>
        <defs>
          <clipPath id={`body-${id}`}>
            <rect x={-1000} y={-1000} width={2400} height={1000 + clipLocalY} />
          </clipPath>
        </defs>

        {/* EKOR + BADAN (terpotong meja; condong berporos di garis meja) */}
        <g clipPath={`url(#body-${id})`}>
          <g transform={rot}>
          <g transform={`rotate(${p.tail ?? 0} 300 430)`}>
            <path d="M 290 430 C 390 420 400 330 362 288" stroke={C.outline} strokeWidth={36} fill="none" strokeLinecap="round" />
            <path d="M 290 430 C 390 420 400 330 362 288" stroke={C.fur} strokeWidth={25} fill="none" strokeLinecap="round" />
            <path d="M 372 340 L 394 344 M 380 316 L 398 312" stroke={C.furDark} strokeWidth={7} strokeLinecap="round" />
          </g>
          <path
            d="M 82 520 C 70 380 115 278 200 278 C 285 278 330 380 318 520 Z"
            fill={C.fur}
            stroke={C.outline}
            strokeWidth={6}
          />
          <ellipse cx={200} cy={425} rx={72} ry={92} fill={C.cream} />
          <path d="M 92 392 Q 112 398 124 386 M 88 440 Q 108 446 120 434 M 308 392 Q 288 398 276 386 M 312 440 Q 292 446 280 434" stroke={C.furDark} strokeWidth={7} fill="none" strokeLinecap="round" />
          {/* tali ID card SMK */}
          <path d="M 158 300 L 190 382 M 242 300 L 210 382" stroke="#2f6fde" strokeWidth={7} strokeLinecap="round" />
          <rect x={172} y={376} width={56} height={42} rx={6} fill="white" stroke={C.outline} strokeWidth={4} />
          <rect x={172} y={376} width={56} height={11} rx={4} fill="#2f6fde" />
          <text x={200} y={409} textAnchor="middle" fontSize={16} fontWeight={900} fill={C.ink} fontFamily="Arial Black, sans-serif">
            SMK
          </text>
          {/* kaki (hanya terlihat saat melompat) */}
          <g fill={C.cream} stroke={C.outline} strokeWidth={5}>
            <ellipse cx={140} cy={516} rx={40} ry={22} />
            <ellipse cx={260} cy={516} rx={40} ry={22} />
          </g>
          </g>
        </g>

        <g transform={rot}>
        {p.armsBehindHead ? arms : null}

        {/* KEPALA */}
        <g transform={`translate(0 ${p.headBob ?? 0}) rotate(${p.headTilt ?? 0} 200 290)`}>
          <g transform={`rotate(${-earDroop} 133 106)`}>
            <path d="M 86 138 L 98 16 L 182 78 Z" fill={C.fur} stroke={C.outline} strokeWidth={6} strokeLinejoin="round" />
            <path d="M 104 114 L 110 50 L 158 86 Z" fill={C.pink} />
          </g>
          <g transform={`rotate(${earDroop} 267 106)`}>
            <path d="M 314 138 L 302 16 L 218 78 Z" fill={C.fur} stroke={C.outline} strokeWidth={6} strokeLinejoin="round" />
            <path d="M 296 114 L 290 50 L 242 86 Z" fill={C.pink} />
          </g>
          <ellipse cx={200} cy={170} rx={140} ry={118} fill={C.fur} stroke={C.outline} strokeWidth={6} />
          <path d="M 200 56 L 200 88 M 168 60 L 176 88 M 232 60 L 224 88" stroke={C.furDark} strokeWidth={9} strokeLinecap="round" />
          <path d="M 62 160 L 84 164 M 64 186 L 84 184 M 338 160 L 316 164 M 336 186 L 316 184" stroke={C.furDark} strokeWidth={7} strokeLinecap="round" />
          <ellipse cx={200} cy={222} rx={58} ry={38} fill={C.cream} />
          <ellipse cx={104} cy={214} rx={24} ry={14} fill={C.pink} opacity={p.blush ?? 0.55} />
          <ellipse cx={296} cy={214} rx={24} ry={14} fill={C.pink} opacity={p.blush ?? 0.55} />
          <path d="M 146 222 L 70 208 M 146 232 L 72 238 M 254 222 L 330 208 M 254 232 L 328 238" stroke={C.outline} strokeWidth={3} strokeLinecap="round" />

          <Eye cx={148} cy={162} side={-1} clipId={`eyeL-${id}`} {...eyeProps} />
          <Eye cx={252} cy={162} side={1} clipId={`eyeR-${id}`} {...eyeProps} />

          {/* alis */}
          <g stroke={C.outline} strokeWidth={9} strokeLinecap="round">
            <line x1={124} y1={112 + face.browY} x2={172} y2={112 + face.browY} transform={`rotate(${face.brow} 148 ${112 + face.browY})`} />
            <line x1={228} y1={112 + face.browY} x2={276} y2={112 + face.browY} transform={`rotate(${-face.brow} 252 ${112 + face.browY})`} />
          </g>

          <Mouth type={face.mouth} open={mouthOpen} jx={pj.x} />
          <path d="M 188 202 L 212 202 L 200 215 Z" fill={C.pink} stroke={C.outline} strokeWidth={4} strokeLinejoin="round" />

          {/* kacamata hitam "santai" */}
          {sunglasses > 0 ? (
            <g transform={`translate(0 ${(1 - sunglasses) * -320})`}>
              <path d="M 100 138 L 192 138 Q 190 196 146 196 Q 102 196 100 138 Z M 208 138 L 300 138 Q 298 196 254 196 Q 210 196 208 138 Z" fill="#111" stroke="#000" strokeWidth={4} />
              <path d="M 188 146 L 212 146 M 100 140 L 62 128 M 300 140 L 338 128" stroke="#111" strokeWidth={8} strokeLinecap="round" />
              <path d="M 118 152 L 136 152 M 226 152 L 244 152" stroke="white" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
            </g>
          ) : null}

          {/* keringat */}
          {sweat > 0 ? (
            <g opacity={sweat} fill="#9fe0ff" stroke={C.outline} strokeWidth={3}>
              {[
                [318, 92, 0],
                [76, 104, 13],
                [300, 60, 7],
              ].map(([sx0, sy0, off]) => {
                const t = ((f + off) % 18) / 18;
                return (
                  <path
                    key={`${sx0}`}
                    d={`M ${sx0} ${sy0 + t * 40} q -12 18 0 24 q 12 -6 0 -24 Z`}
                    opacity={1 - t * 0.6}
                  />
                );
              })}
            </g>
          ) : null}

          {/* gelembung ingus khas orang ketiduran */}
          {bubble > 0 ? (
            <g>
              <circle
                cx={218 + bubble * 26}
                cy={214 + bubble * 10}
                r={6 + bubble * 42}
                fill="rgba(170,220,255,0.45)"
                stroke="rgba(110,180,235,0.95)"
                strokeWidth={3}
              />
              <path
                d={`M ${206 + bubble * 14} ${200 + bubble * -12} q 8 -10 20 -10`}
                stroke="white"
                strokeWidth={4}
                fill="none"
                strokeLinecap="round"
                opacity={0.9}
              />
            </g>
          ) : null}
        </g>

        {p.armsBehindHead ? null : arms}
        </g>
      </svg>
    </div>
  );
};
