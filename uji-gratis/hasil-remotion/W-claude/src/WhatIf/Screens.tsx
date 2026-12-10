import React from "react";
import { FONT_MONO, FONT_TITLE, ip, jitter } from "./helpers";

// Isi layar laptop di tiap adegan (semuanya HTML/CSS biasa)

const KW = "#ff79c6";
const FN = "#50fa7b";
const VAR = "#8be9fd";
const STR = "#f1fa8c";
const CM = "#7f8bb3";
const P = "#f8f8f2";

type Tok = [string, string];

export const CODE: Tok[][] = [
  [["import ", KW], ["ajaib ", VAR], ["from ", KW], ['"otak-ai"', STR], [";", P]],
  [["function ", KW], ["buatAplikasi", FN], ["() {", P]],
  [["  const ", KW], ["ide ", VAR], ["= ", P], ["ajaib", VAR], [".", P], ["cariIde", FN], ["();", P]],
  [["  const ", KW], ["app ", VAR], ["= ", P], ["ajaib", VAR], [".", P], ["ngoding", FN], ["(ide);", P]],
  [["  if ", KW], ["(bug) ", P], ["abaikan", FN], ["();", P], [" // aman", CM]],
  [["  return ", KW], ["app", VAR], [";", P]],
  [["}", P]],
  [["kirim", FN], ["(", P], ["buatAplikasi", FN], ["());", P]],
  [["// guru pasti kagum", CM]],
];

export const countChars = (lines: Tok[][]) =>
  lines.reduce((a, l) => a + l.reduce((b, t) => b + t[0].length, 0) + 1, 0) - 1;

// layar muat 7 baris; mulai menggulir saat baris ke-8 diketik
const CODE_SCROLL_FROM = countChars(CODE.slice(0, 7)) + 1;

const lineStyle: React.CSSProperties = {
  fontFamily: FONT_MONO,
  fontSize: 20,
  lineHeight: "27px",
  whiteSpace: "pre",
  height: 27,
};

// menampilkan kode sampai sejumlah karakter tertentu (efek "mengetik sendiri")
const CodeLines: React.FC<{ chars: number; lines?: Tok[][]; cursor?: boolean }> = ({ chars, lines = CODE, cursor }) => {
  let left = chars;
  return (
    <>
      {lines.map((line, li) => {
        if (left <= 0) return null;
        const out: React.ReactNode[] = [];
        for (let ti = 0; ti < line.length && left > 0; ti++) {
          const [txt, col] = line[ti];
          const part = txt.slice(0, left);
          left -= txt.length;
          out.push(
            <span key={ti} style={{ color: col }}>
              {part}
            </span>,
          );
        }
        left -= 1; // pindah baris
        const isLast = left <= 0;
        return (
          <div key={li} style={lineStyle}>
            <span style={{ color: "#4b5374", display: "inline-block", width: 30 }}>{li + 1}</span>
            {out}
            {cursor && isLast ? <span style={{ background: "#f8f8f2", color: "transparent" }}>_</span> : null}
          </div>
        );
      })}
    </>
  );
};

const TitleBar: React.FC<{ title: string; color?: string }> = ({ title, color = "#252a45" }) => (
  <div
    style={{
      height: 30,
      background: color,
      display: "flex",
      alignItems: "center",
      gap: 7,
      padding: "0 10px",
      fontFamily: FONT_MONO,
      fontSize: 15,
      color: "#c9d1ff",
    }}
  >
    <div style={{ width: 11, height: 11, borderRadius: 6, background: "#ff5f57" }} />
    <div style={{ width: 11, height: 11, borderRadius: 6, background: "#febc2e" }} />
    <div style={{ width: 11, height: 11, borderRadius: 6, background: "#28c840" }} />
    <span style={{ marginLeft: 8 }}>{title}</span>
  </div>
);

// ADEGAN 1: editor kosong, tugas belum dikerjakan
export const EditorScreen: React.FC<{ frame: number }> = ({ frame }) => {
  const cursorOn = Math.floor(frame / 12) % 2 === 0;
  const lines: Tok[][] = [
    [["# Tugas Akhir: Aplikasi Kasir", CM]],
    [["# Deadline: BESOK PAGI!!", "#ff6e6e"]],
    [["", P]],
    [["def ", KW], ["main", FN], ["():", P]],
    [["    # TODO: semuanya", CM]],
    [["    ", P]],
  ];
  return (
    <div style={{ width: "100%", height: "100%", background: "#161a2e" }}>
      <TitleBar title="tugas_akhir.py" />
      <div style={{ padding: "10px 12px" }}>
        <CodeLines chars={countChars(lines)} lines={lines} cursor={cursorOn} />
      </div>
    </div>
  );
};

// ADEGAN 2: Oyen mengetik perintah, lalu kode muncul sendiri
export const PromptScreen: React.FC<{ typed: number; codeChars: number; progress: number; done: number; flash: number }> = ({
  typed,
  codeChars,
  progress,
  done,
  flash,
}) => {
  const cmd = "buatkan aplikasi!";
  return (
    <div style={{ width: "100%", height: "100%", background: "#161a2e", position: "relative" }}>
      <TitleBar title="AI-Koder 3000" />
      <div style={{ padding: "8px 12px" }}>
        <div style={{ ...lineStyle, fontSize: 22, color: "#ffd166", fontWeight: 700 }}>
          {"> "}
          {cmd.slice(0, typed)}
          {codeChars <= 0 ? <span style={{ background: "#ffd166", color: "transparent" }}>_</span> : null}
        </div>
        <div style={{ height: 200, overflow: "hidden" }}>
          <div style={{ transform: `translateY(${-ip(codeChars, [CODE_SCROLL_FROM, countChars(CODE)], [0, 56])}px)` }}>
            <CodeLines chars={codeChars} cursor />
          </div>
        </div>
      </div>
      {progress > 0 ? (
        <div style={{ position: "absolute", left: 12, right: 12, bottom: 10, height: 22, background: "#2b3155", borderRadius: 11, overflow: "hidden" }}>
          <div style={{ width: `${progress * 100}%`, height: "100%", background: "linear-gradient(90deg,#50fa7b,#8be9fd)" }} />
          <div style={{ position: "absolute", inset: 0, textAlign: "center", fontFamily: FONT_MONO, fontSize: 15, lineHeight: "22px", color: "#0f1222", fontWeight: 700 }}>
            {Math.round(progress * 100)}%
          </div>
        </div>
      ) : null}
      {done > 0 ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(-50%, -50%) scale(${done}) rotate(-6deg)`,
            background: "#50fa7b",
            color: "#0f1222",
            border: "5px solid #0f1222",
            borderRadius: 14,
            padding: "8px 22px",
            fontFamily: FONT_TITLE,
            fontSize: 38,
            whiteSpace: "nowrap",
          }}
        >
          APLIKASI JADI!
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, background: "white", opacity: flash }} />
    </div>
  );
};

// ADEGAN 3: kode berputar kencang, layar memerah
export const HotScreen: React.FC<{ frame: number; heat: number }> = ({ frame, heat }) => {
  const g = jitter(frame, "glitch", heat * 6);
  const scroll = (frame * (8 + heat * 30)) % (CODE.length * 27);
  const temp = Math.round(ip(heat, [0.3, 1], [72, 999]));
  const blink = Math.floor(frame / 4) % 2 === 0;
  return (
    <div style={{ width: "100%", height: "100%", background: "#161a2e", position: "relative", overflow: "hidden" }}>
      <div style={{ transform: `translate(${g.x}px, ${-scroll}px)`, padding: "8px 12px" }}>
        {[0, 1, 2].map((k) => (
          <CodeLines key={k} chars={999} />
        ))}
      </div>
      <div style={{ position: "absolute", inset: 0, background: "#ff2a00", opacity: heat * 0.45, mixBlendMode: "screen" }} />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 24,
          transform: `translateX(-50%) scale(${blink ? 1.06 : 1})`,
          background: blink ? "#ff2a00" : "#ffd166",
          color: blink ? "white" : "#3b0a00",
          border: "4px solid #1b0500",
          borderRadius: 10,
          padding: "4px 16px",
          fontFamily: FONT_TITLE,
          fontSize: 30,
          whiteSpace: "nowrap",
        }}
      >
        SUHU: {temp}°C
      </div>
    </div>
  );
};

// ADEGAN 4a: error kehabisan memori
export const ErrorScreen: React.FC<{ pop: number }> = ({ pop }) => (
  <div style={{ width: "100%", height: "100%", background: "#2440a8", position: "relative" }}>
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: 420,
        transform: `translate(-50%, -50%) scale(${pop})`,
        background: "#f1f1f4",
        border: "4px solid #111",
        borderRadius: 10,
        overflow: "hidden",
        boxShadow: "6px 6px 0 rgba(0,0,0,0.4)",
      }}
    >
      <div style={{ background: "#d92b2b", color: "white", fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, padding: "5px 10px" }}>
        ERROR
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 16px 8px" }}>
        <div
          style={{
            width: 64,
            height: 64,
            flexShrink: 0,
            borderRadius: 32,
            background: "#e53935",
            border: "4px solid #111",
            color: "white",
            fontFamily: FONT_TITLE,
            fontSize: 40,
            lineHeight: "56px",
            textAlign: "center",
          }}
        >
          X
        </div>
        <div style={{ fontFamily: FONT_TITLE, fontSize: 31, color: "#111", lineHeight: 1.05 }}>Kehabisan memori</div>
      </div>
      <div style={{ fontFamily: FONT_MONO, fontSize: 16, color: "#444", padding: "0 16px 14px 94px" }}>RAM terpakai: 9.999.999%</div>
    </div>
  </div>
);

// ADEGAN 4b: solusi "jenius" Oyen
export const SearchScreen: React.FC<{ typed: number; dl: number; frame: number }> = ({ typed, dl, frame }) => {
  const q = "cara download RAM gratis";
  const cursorOn = Math.floor(frame / 8) % 2 === 0;
  return (
    <div style={{ width: "100%", height: "100%", background: "#f4f6fb", position: "relative" }}>
      <TitleBar title="Peramban" color="#d9deea" />
      <div style={{ textAlign: "center", fontFamily: FONT_TITLE, fontSize: 34, marginTop: 22, color: "#2f6fde", letterSpacing: 1 }}>
        Cari<span style={{ color: "#ff8f1f" }}>In</span>
      </div>
      <div
        style={{
          margin: "16px 26px 0",
          height: 48,
          border: "3px solid #2f6fde",
          borderRadius: 24,
          background: "white",
          fontFamily: FONT_MONO,
          fontSize: 22,
          lineHeight: "42px",
          padding: "0 18px",
          color: "#111",
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        {q.slice(0, typed)}
        {cursorOn ? <span style={{ color: "#2f6fde" }}>|</span> : null}
      </div>
      {dl > 0 ? (
        <div style={{ margin: "22px 26px 0", fontFamily: FONT_MONO, fontSize: 18, color: "#333", opacity: Math.min(1, dl * 4) }}>
          Mengunduh RAM 128GB... 1%
          <div style={{ marginTop: 8, height: 18, borderRadius: 9, background: "#d8dceb", overflow: "hidden" }}>
            <div style={{ width: "1.5%", height: "100%", background: "#ff8f1f" }} />
          </div>
          <div style={{ marginTop: 6, fontSize: 14, color: "#888" }}>sisa waktu: 3.000 tahun</div>
        </div>
      ) : null}
    </div>
  );
};
