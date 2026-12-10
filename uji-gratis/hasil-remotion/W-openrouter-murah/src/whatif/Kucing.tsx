import React from "react";

export type Ekspresi =
  | "tidur"
  | "ngantuk"
  | "fokus"
  | "senang"
  | "kaget"
  | "panik"
  | "pusing"
  | "malas";

export type Pose = "turun" | "ngetik" | "angkat" | "goyang" | "satuAngkat" | "tiup";

const ORANGE = "#F59B3C";
const GARIS = "#7A4310";
const KREM = "#FFE7C2";
const MATA = "#2B1B08";

// Sudut lengan per pose (derajat, diputar di sekitar bahu)
const PosisiPose: Record<Pose, { kiri: number; kanan: number; getar?: number }> = {
  turun: { kiri: 18, kanan: -18 },
  ngetik: { kiri: 60, kanan: 75, getar: 0 },
  angkat: { kiri: 152, kanan: -152 },
  goyang: { kiri: 145, kanan: -145, getar: 28 },
  satuAngkat: { kiri: 20, kanan: -140 },
  tiup: { kiri: -118, kanan: 118 },
};

const Mata: React.FC<{ e: Ekspresi; t: number }> = ({ e, t }) => {
  switch (e) {
    case "tidur":
      return (
        <g stroke={GARIS} strokeWidth={5} fill="none" strokeLinecap="round">
          <path d="M 82 96 q 14 13 28 0" />
          <path d="M 130 96 q 14 13 28 0" />
        </g>
      );
    case "ngantuk":
      return (
        <g>
          <ellipse cx={96} cy={97} rx={11} ry={7} fill="#fff" stroke={GARIS} strokeWidth={4} />
          <ellipse cx={144} cy={97} rx={11} ry={7} fill="#fff" stroke={GARIS} strokeWidth={4} />
          <circle cx={96} cy={99} r={3.4} fill={MATA} />
          <circle cx={144} cy={99} r={3.4} fill={MATA} />
          <path d="M 83 92 q 13 -7 26 -1" stroke={GARIS} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M 131 92 q 13 -7 26 -1" stroke={GARIS} strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      );
    case "fokus":
      return (
        <g>
          <ellipse cx={96} cy={97} rx={10} ry={6.5} fill="#fff" stroke={GARIS} strokeWidth={4} />
          <ellipse cx={144} cy={97} rx={10} ry={6.5} fill="#fff" stroke={GARIS} strokeWidth={4} />
          <circle cx={97} cy={98} r={3.6} fill={MATA} />
          <circle cx={143} cy={98} r={3.6} fill={MATA} />
          <path d="M 82 86 l 26 7" stroke={GARIS} strokeWidth={5} strokeLinecap="round" />
          <path d="M 158 86 l -26 7" stroke={GARIS} strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    case "senang":
      return (
        <g>
          <path d="M 82 96 q 14 -15 28 0" stroke={GARIS} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M 130 96 q 14 -15 28 0" stroke={GARIS} strokeWidth={5} fill="none" strokeLinecap="round" />
          <ellipse cx={76} cy={116} rx={11} ry={7} fill="#F97B6B" opacity={0.55} />
          <ellipse cx={164} cy={116} rx={11} ry={7} fill="#F97B6B" opacity={0.55} />
        </g>
      );
    case "kaget":
      return (
        <g>
          <circle cx={96} cy={96} r={13} fill="#fff" stroke={GARIS} strokeWidth={4} />
          <circle cx={144} cy={96} r={13} fill="#fff" stroke={GARIS} strokeWidth={4} />
          <circle cx={96} cy={97} r={4.5} fill={MATA} />
          <circle cx={144} cy={97} r={4.5} fill={MATA} />
          <path d="M 80 74 q 16 -9 30 -3" stroke={GARIS} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M 160 74 q -16 -9 -30 -3" stroke={GARIS} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      );
    case "panik": {
      const g = Math.sin(t * 1.35) * 3.5;
      return (
        <g>
          <circle cx={96} cy={95} r={14.5} fill="#fff" stroke={GARIS} strokeWidth={4} />
          <circle cx={144} cy={95} r={14.5} fill="#fff" stroke={GARIS} strokeWidth={4} />
          <circle cx={96 + g} cy={96 - g} r={5} fill={MATA} />
          <circle cx={144 - g} cy={96 + g} r={5} fill={MATA} />
          <path d="M 78 72 q 18 -11 32 -3" stroke={GARIS} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M 162 72 q -18 -11 -32 -3" stroke={GARIS} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      );
    }
    case "pusing":
      return (
        <g stroke={GARIS} strokeWidth={5.5} strokeLinecap="round">
          <path d="M 87 87 l 18 18 M 105 87 l -18 18" />
          <path d="M 135 87 l 18 18 M 153 87 l -18 18" />
        </g>
      );
    case "malas":
      return (
        <g>
          <ellipse cx={96} cy={97} rx={11} ry={8} fill="#fff" stroke={GARIS} strokeWidth={4} />
          <ellipse cx={144} cy={97} rx={11} ry={8} fill="#fff" stroke={GARIS} strokeWidth={4} />
          <circle cx={99} cy={96} r={3.6} fill={MATA} />
          <circle cx={141} cy={96} r={3.6} fill={MATA} />
          <path d="M 83 89 h 26" stroke={GARIS} strokeWidth={4} strokeLinecap="round" />
          <path d="M 131 89 h 26" stroke={GARIS} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
  }
};

const Mulut: React.FC<{ e: Ekspresi; t: number }> = ({ e, t }) => {
  switch (e) {
    case "tidur": {
      const s = 1 + Math.sin(t / 8) * 0.25;
      return <ellipse cx={120} cy={125} rx={8 * s} ry={6 * s} fill="#5B2A2A" stroke={GARIS} strokeWidth={3} />;
    }
    case "ngantuk":
      return (
        <g>
          <ellipse cx={120} cy={126} rx={7} ry={9} fill="#5B2A2A" stroke={GARIS} strokeWidth={3} />
          <ellipse cx={131} cy={139} rx={5} ry={7} fill="#9CD2FF" opacity={0.9} />
        </g>
      );
    case "fokus":
      return <path d="M 109 124 h 22" stroke={GARIS} strokeWidth={5} strokeLinecap="round" />;
    case "senang":
      return (
        <g>
          <path d="M 100 118 q 20 26 40 0 z" fill="#5B2A2A" stroke={GARIS} strokeWidth={4} />
          <ellipse cx={120} cy={131} rx={9} ry={5} fill="#F2708A" />
        </g>
      );
    case "kaget":
      return <ellipse cx={120} cy={127} rx={12} ry={15} fill="#5B2A2A" stroke={GARIS} strokeWidth={3} />;
    case "panik": {
      const s = 1 + Math.sin(t * 1.1) * 0.18;
      return <ellipse cx={120} cy={126} rx={11 * s} ry={13 * s} fill="#5B2A2A" stroke={GARIS} strokeWidth={3} />;
    }
    case "pusing":
      return (
        <path d="M 102 123 q 9 -9 18 0 q 9 9 18 0" stroke={GARIS} strokeWidth={5} fill="none" strokeLinecap="round" />
      );
    case "malas":
      return <path d="M 106 122 q 16 12 32 -3" stroke={GARIS} strokeWidth={5} fill="none" strokeLinecap="round" />;
  }
};

const Tangan: React.FC<{ sx: number; angle: number }> = ({ sx, angle }) => (
  <g transform={`rotate(${angle} ${sx} 180)`}>
    <line x1={sx} y1={180} x2={sx} y2={232} stroke={GARIS} strokeWidth={22} strokeLinecap="round" />
    <line x1={sx} y1={180} x2={sx} y2={230} stroke={ORANGE} strokeWidth={14} strokeLinecap="round" />
    <circle cx={sx} cy={233} r={12} fill={KREM} stroke={GARIS} strokeWidth={4} />
  </g>
);

export const Kucing: React.FC<{
  ekspresi: Ekspresi;
  pose?: Pose;
  t?: number;
  squashX?: number;
  squashY?: number;
  miring?: number;
  tailExtra?: number;
  pipi?: boolean;
  style?: React.CSSProperties;
}> = ({
  ekspresi,
  pose = "turun",
  t = 0,
  squashX = 1,
  squashY = 1,
  miring = 0,
  tailExtra = 0,
  pipi = false,
  style,
}) => {
  const pd = PosisiPose[pose];
  const getar = pd.getar ?? 0;
  const bob = Math.sin(t * 0.55);
  const aKiri =
    pd.kiri + (getar ? Math.sin(t * 0.9) * getar : 0) + (pose === "ngetik" ? bob * 5 : 0);
  const aKanan =
    pd.kanan - (getar ? Math.sin(t * 0.9) * getar : 0) - (pose === "ngetik" ? bob * 5 : 0);
  const tailA = Math.sin(t * 0.4) * 10 + tailExtra;
  const headBob =
    ekspresi === "tidur" ? Math.sin(t / 8) * 3.5 : ekspresi === "panik" ? Math.sin(t * 1.2) * 3 : Math.sin(t * 0.25) * 2;

  return (
    <div style={{ width: 240, height: 260, position: "relative", ...style }}>
      <svg viewBox="0 0 240 260" width="100%" height="100%" style={{ overflow: "visible", display: "block" }}>
        <g transform={`translate(120 240) rotate(${miring}) scale(${squashX} ${squashY}) translate(-120 -240)`}>
          {/* ekor */}
          <g transform={`rotate(${tailA} 165 205)`}>
            <path d="M 165 205 q 50 12 62 -16 q 8 -22 -10 -30" fill="none" stroke={GARIS} strokeWidth={23} strokeLinecap="round" />
            <path d="M 165 205 q 50 12 62 -16 q 8 -22 -10 -30" fill="none" stroke={ORANGE} strokeWidth={14} strokeLinecap="round" />
          </g>

          {/* badan */}
          <ellipse cx={120} cy={196} rx={60} ry={48} fill={ORANGE} stroke={GARIS} strokeWidth={5} />
          <ellipse cx={120} cy={206} rx={34} ry={26} fill={KREM} />
          <ellipse cx={90} cy={240} rx={17} ry={11} fill={ORANGE} stroke={GARIS} strokeWidth={4} />
          <ellipse cx={150} cy={240} rx={17} ry={11} fill={ORANGE} stroke={GARIS} strokeWidth={4} />

          {/* lengan */}
          <Tangan sx={68} angle={aKiri} />
          <Tangan sx={172} angle={aKanan} />

          {/* kepala */}
          <g transform={`translate(0 ${headBob})`}>
            <path d="M 74 62 L 58 12 L 108 42 Z" fill={ORANGE} stroke={GARIS} strokeWidth={5} strokeLinejoin="round" />
            <path d="M 166 62 L 182 12 L 132 42 Z" fill={ORANGE} stroke={GARIS} strokeWidth={5} strokeLinejoin="round" />
            <path d="M 72 52 L 65 26 L 94 42 Z" fill="#F2708A" />
            <path d="M 168 52 L 175 26 L 146 42 Z" fill="#F2708A" />
            <circle cx={120} cy={100} r={56} fill={ORANGE} stroke={GARIS} strokeWidth={5} />
            <g stroke={GARIS} strokeWidth={5} strokeLinecap="round">
              <path d="M 106 47 v 13" />
              <path d="M 120 45 v 15" />
              <path d="M 134 47 v 13" />
            </g>
            <Mata e={ekspresi} t={t} />
            <path d="M 113 108 L 127 108 L 120 117 Z" fill="#D96A4E" stroke={GARIS} strokeWidth={3} strokeLinejoin="round" />
            <Mulut e={ekspresi} t={t} />
            <g stroke={GARIS} strokeWidth={3} strokeLinecap="round">
              <path d="M 70 112 L 36 106" />
              <path d="M 70 118 L 36 122" />
              <path d="M 170 112 L 204 106" />
              <path d="M 170 118 L 204 122" />
            </g>
            {pipi && (
              <g fill={KREM} opacity={0.95} stroke={GARIS} strokeWidth={3}>
                <circle cx={80} cy={116} r={16} />
                <circle cx={160} cy={116} r={16} />
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  );
};
