import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Timeline (30 fps, total 10 detik = 300 frame)
const TITLE = "Claude Code Gratis?";
const TITLE_START = 15; // 0,5 detik
const TITLE_END = 55; // huruf terakhir selesai muncul (~1,8 detik)
const CARDS_START = 90; // 3 detik
const CARD_STAGGER = 10; // jeda antar kartu
const CHART_START = 180; // 6 detik
const CHART_STAGGER = 10;
const FADE_START = 270; // 9 detik
const FADE_END = 300; // layar gelap di akhir

const CARDS = ["Lokal", "Cloud", "Berbayar"];
const BARS = [
  { value: 21, label: "21" },
  { value: 2.4, label: "2,4" },
  { value: 6, label: "6" },
];
const BAR_MAX_VALUE = 21;
const BAR_MAX_HEIGHT = 380;
const BAR_BASELINE_Y = 1000;

export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Seluruh elemen (termasuk latar) memudar ke hitam di detik 9.
  const fadeOut = interpolate(frame, [FADE_START, FADE_END], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // (2) Judul muncul huruf demi huruf.
  const charsShown = Math.floor(
    interpolate(frame, [TITLE_START, TITLE_END], [0, TITLE.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          opacity: fadeOut,
          background:
            "linear-gradient(160deg, #0a1a4a 0%, #1c0b3d 55%, #2a0a4a 100%)",
          fontFamily: "system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
          color: "#ffffff",
        }}
      >
        {/* (2) Judul */}
        <div
          style={{
            position: "absolute",
            top: 110,
            left: 0,
            right: 0,
            textAlign: "center",
            fontSize: 130,
            fontWeight: 800,
            whiteSpace: "pre",
            lineHeight: 1.1,
          }}
        >
          {TITLE.slice(0, charsShown)}
        </div>

        {/* (3) Tiga kartu, masuk dari bawah dengan spring */}
        <div
          style={{
            position: "absolute",
            top: 330,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            gap: 60,
          }}
        >
          {CARDS.map((label, i) => {
            const f = frame - (CARDS_START + i * CARD_STAGGER);
            const progress =
              f < 0
                ? 0
                : spring({ frame: f, fps, config: { damping: 14, stiffness: 120 } });
            return (
              <div
                key={label}
                style={{
                  width: 400,
                  height: 170,
                  borderRadius: 24,
                  background: "rgba(255, 255, 255, 0.12)",
                  border: "3px solid rgba(255, 255, 255, 0.35)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 64,
                  fontWeight: 700,
                  opacity: Math.min(1, progress),
                  transform: `translateY(${(1 - progress) * 500}px)`,
                }}
              >
                {label}
              </div>
            );
          })}
        </div>

        {/* (4) Grafik batang sederhana, tumbuh dari bawah */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 1080,
          }}
        >
          {BARS.map((bar, i) => {
            const f = frame - (CHART_START + i * CHART_STAGGER);
            const progress =
              f < 0
                ? 0
                : spring({ frame: f, fps, config: { damping: 18, stiffness: 90 } });
            const targetHeight = (bar.value / BAR_MAX_VALUE) * BAR_MAX_HEIGHT;
            const height = progress * targetHeight;
            const barWidth = 180;
            const gap = 120;
            const totalWidth = BARS.length * barWidth + (BARS.length - 1) * gap;
            const left = (1920 - totalWidth) / 2 + i * (barWidth + gap);
            return (
              <div key={bar.label}>
                <div
                  style={{
                    position: "absolute",
                    left,
                    top: BAR_BASELINE_Y - height,
                    width: barWidth,
                    height,
                    borderRadius: "12px 12px 0 0",
                    background:
                      "linear-gradient(180deg, #7dd3fc 0%, #a78bfa 100%)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: left - 40,
                    width: barWidth + 80,
                    top: BAR_BASELINE_Y - height - 70,
                    textAlign: "center",
                    fontSize: 44,
                    fontWeight: 700,
                    opacity: progress,
                    whiteSpace: "pre",
                  }}
                >
                  {`${bar.label} menit`}
                </div>
              </div>
            );
          })}
          <div
            style={{
              position: "absolute",
              left: (1920 - (BARS.length * 180 + (BARS.length - 1) * 120)) / 2,
              top: BAR_BASELINE_Y,
              width: BARS.length * 180 + (BARS.length - 1) * 120,
              height: 4,
              background: "rgba(255, 255, 255, 0.5)",
            }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
