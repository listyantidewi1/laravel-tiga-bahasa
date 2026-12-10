import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const FONT_SANS =
  "'Segoe UI', 'Trebuchet MS', -apple-system, BlinkMacSystemFont, sans-serif";
const FONT_MONO = "'Consolas', 'Courier New', monospace";

export const OverlayTexts: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // === 1. JUDUL ATAS (Detik 0 - 3 / Frame 0 - 89) ===
  const titleIn = spring({
    frame: frame - 3,
    fps,
    config: { damping: 13, stiffness: 150 },
  });
  const titleOut = interpolate(frame, [80, 89], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleOpacity = Math.min(titleIn, titleOut);
  const titleTranslateY = interpolate(titleIn, [0, 1], [-60, 0]);

  // === 2. TULISAN "Error!" MERAH (Detik 3 - 5,5 / Frame 90 - 164) ===
  const errorPop =
    frame >= 90
      ? spring({
          frame: frame - 90,
          fps,
          config: { damping: 8, stiffness: 240, mass: 0.65 },
        })
      : 0;
  const errorOut = interpolate(frame, [157, 165], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const errorOpacity = frame >= 90 && frame <= 165 ? errorOut : 0;
  const errorShakeIntensity = interpolate(frame, [90, 130, 164], [1, 0.45, 0.15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const errorShakeX = Math.sin(frame * 2.6) * 10 * errorShakeIntensity;
  const errorShakeRot = Math.cos(frame * 2.2) * 2.2 * errorShakeIntensity;

  // === 3. PESAN PENUTUP (Detik 5,5 - 8 / muncul setelah titik koma ditempel di Frame 186+) ===
  const quoteIn =
    frame >= 186
      ? spring({
          frame: frame - 186,
          fps,
          config: { damping: 14, stiffness: 150 },
        })
      : 0;
  const quoteTranslateY = interpolate(quoteIn, [0, 1], [50, 0]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: FONT_SANS }}>
      {/* ADEGAN 1: JUDUL DI ATAS */}
      {frame < 90 && (
        <div
          style={{
            position: "absolute",
            top: 26,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: titleOpacity,
            transform: `translateY(${titleTranslateY}px) scale(${interpolate(
              titleIn,
              [0, 1],
              [0.9, 1],
            )})`,
          }}
        >
          <div
            style={{
              background: "rgba(15, 23, 42, 0.88)",
              border: "3px solid #38bdf8",
              borderRadius: 24,
              padding: "12px 36px 15px",
              boxShadow: "0 14px 34px rgba(2, 132, 199, 0.35)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
            }}
          >
            <div
              style={{
                fontSize: 17,
                fontWeight: 800,
                letterSpacing: 3,
                color: "#38bdf8",
                textTransform: "uppercase",
                fontFamily: FONT_MONO,
              }}
            >
              {"<Kisah Ngoding Anak SMK />"}
            </div>
            <div
              style={{
                fontSize: 44,
                fontWeight: 900,
                color: "#f8fafc",
                letterSpacing: -0.5,
                textShadow: "0 4px 14px rgba(0,0,0,0.45)",
                display: "flex",
                alignItems: "center",
                gap: 14,
              }}
            >
              <span>Robot Kecil dan Titik Koma yang Hilang</span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "#facc15",
                  color: "#451a03",
                  fontFamily: FONT_MONO,
                  fontWeight: 900,
                  fontSize: 38,
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  boxShadow: "0 4px 0 #b45309",
                }}
              >
                ;
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ADEGAN 2: TULISAN "Error!" MERAH (di atas laptop agar lompatan robot di kanan 100% bebas!) */}
      {frame >= 90 && frame <= 165 && (
        <div
          style={{
            position: "absolute",
            top: 48,
            left: 118,
            display: "flex",
            justifyContent: "flex-start",
            opacity: errorOpacity,
            transform: `translateX(${errorShakeX}px) rotate(${errorShakeRot}deg) scale(${errorPop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #ef4444 0%, #991b1b 100%)",
              border: "5px solid #fecaca",
              borderRadius: 28,
              padding: "16px 48px 20px",
              boxShadow:
                "0 20px 50px rgba(220, 38, 38, 0.7), 0 0 36px rgba(239, 68, 68, 0.65)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
            }}
          >
            <div
              style={{
                fontSize: 84,
                fontWeight: 900,
                color: "#ffffff",
                lineHeight: 1.02,
                letterSpacing: 2,
                textShadow: "0 6px 0 #7f1d1d",
              }}
            >
              Error!
            </div>
            <div
              style={{
                fontSize: 23,
                fontWeight: 700,
                fontFamily: FONT_MONO,
                color: "#fef08a",
                letterSpacing: 0.5,
              }}
            >
              SyntaxError: titik koma (;) hilang!
            </div>
          </div>
        </div>
      )}

      {/* ADEGAN 3: TEKS PENUTUP "Satu titik koma bisa mengubah segalanya." */}
      {frame >= 186 && (
        <div
          style={{
            position: "absolute",
            bottom: 46,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: quoteIn,
            transform: `translateY(${quoteTranslateY}px) scale(${interpolate(
              quoteIn,
              [0, 1],
              [0.92, 1],
            )})`,
          }}
        >
          <div
            style={{
              background: "rgba(15, 23, 42, 0.88)",
              border: "3px solid #4ade80",
              borderRadius: 24,
              padding: "18px 46px",
              boxShadow: "0 18px 44px rgba(34, 197, 94, 0.35)",
              display: "flex",
              alignItems: "center",
              gap: 18,
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#4ade80",
                color: "#052e16",
                fontFamily: FONT_MONO,
                fontWeight: 900,
                fontSize: 38,
                width: 52,
                height: 52,
                borderRadius: 14,
              }}
            >
              ;
            </span>
            <span
              style={{
                fontSize: 44,
                fontWeight: 800,
                color: "#f8fafc",
                letterSpacing: -0.3,
              }}
            >
              Satu titik koma bisa mengubah segalanya.
            </span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
