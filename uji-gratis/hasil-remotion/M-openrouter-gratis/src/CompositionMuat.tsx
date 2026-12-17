import { CalculateMetadataFunction, Composition } from "remotion";
import { useCurrentFrame, interpolate, spring } from "remotion";

// Helper: SVG box with label
const MemBoxSVG = ({ label, sizeGB, color, isFilled = true }) => {
  const width = sizeGB * 10; // scale roughly
  const height = 40;
  return (
    <svg width={width + 20} height={height + 20} style={{ margin: "2px" }}>
      <rect
        x="10"
        y="10"
        width={width}
        height={height}
        rx="5"
        fill={color}
        stroke="rgb(85,85,85)"
        strokeWidth={1}
      />
      <text
        x={width / 2 + 10}
        y={height / 2 + 14}
        fontFamily="Arial"
        fontSize={12}
        fill="rgb(255,255,255)"
        textAnchor="middle"
      >
        {label} ({sizeGB} GB)
      </text>
    </svg>
  );
};

type Props = {};

const calculateMetadata: CalculateMetadataFunction<Props> = () => {
  return {};
};

export const CompositionMuat = () => {
  return (
    <Composition
      id="MuatComp"
      component={MuatComponent}
      durationInFrames={450} // 15 detik × 30 fps
      fps={30}
      width={1920}
      height={1080}
      calculateMetadata={calculateMetadata}
    />
  );
};

// Use useCurrentFrame hook with proper null handling
const MuatComponent: React.FC<Props> = () => {
  const frame = useCurrentFrame();
  const f = frame?.val ?? 0;

  // Scene 1: Detik 0-3 (0-90 frames)
  const scene1 = f <= 90;

  // Scene 2: Detik 3-7 (90-210 frames)
  const scene2 = f > 90 && f <= 210;

  // Scene 3: Detik 7-11 (210-330 frames)
  const scene3 = f > 210 && f <= 330;

  // Scene 4: Detik 11-15 (330-450 frames)
  const scene4 = f > 330 && f <= 450;

  // Interpolated left position for falling model block in scene 2
  const modelLeft = interpolate(f, [90, 120], [30, 50], spring);

  return (
    <div style={{ width: "100%", height: "100%", background: "rgb(10,10,10)", color: "rgb(255,255,255)", fontFamily: "Arial, sans-serif" }}>
      {/* Title overlay that changes per scene */}
      {scene1 && (
        <div style={{
          position: "absolute", top: 40, left: "50%", transform: "translateX(-50%)",
          fontSize: 48, fontWeight: "bold", textAlign: "center", color: "rgb(255,215,0)"
        }}>
          Kenapa model AI besar tidak muat di laptopku?
        </div>
      )}

      {scene2 && (
        <div style={{
          position: "absolute", top: 40, left: "50%", transform: "translateX(-50%)",
          fontSize: 36, color: "rgb(204,204,204)"
        }}>
          Kenapa model AI besar tidak muat di laptopku?
        </div>
      )}

      {scene3 && (
        <div style={{
          position: "absolute", top: 40, left: "50%", transform: "translateX(-50%)",
          fontSize: 36, color: "rgb(255,95,87)"
        }}>
          KESULITAN MEMORI
        </div>
      )}

      {scene4 && (
        <div style={{
          position: "absolute", top: 40, left: "50%", transform: "translateX(-50%)",
          fontSize: 36, color: "rgb(125,211,247)"
        }}>
          Model besar? Jalankan di cloud, atau pilih yang kecil.
        </div>
      )}

      {/* Laptop area - centered at bottom */}
      <div
        style={{
          position: "absolute", bottom: 80, left: "50%", transform: "translateX(-50%)",
          display: "flex", alignItems: "center", gap: "20px"
        }}
      >
        {/* Left: VRAM container */}
        <div
          style={{
            width: 180, height: 100, background: "rgb(26,58,26)", border: "2px solid rgb(46,204,113)",
            borderRadius: "8px", position: "relative", overflow: "hidden"
          }}
        >
          <div style={{ padding: "8px" }}>
            <div style={{ fontSize: 12, color: "rgb(46,204,113)", marginBottom: 4 }}>VRAM</div>
            <div style={{ fontSize: 10, color: "rgb(255,255,255)" }}>4 GB</div>
          </div>
          {/* Render model block based on scene */}
          {scene1 && (
            <div
              style={{
                width: 80, height: 30, background: "rgb(232,232,232)",
                position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)",
                borderRadius: "4px", marginBottom: 5, animation: "fallIn 0.5s ease-out"
              }}
            >
              Model 4B
            </div>
          )}
          {scene2 && (
            <div
              style={{
                width: 80, height: 30, background: "rgb(232,232,232)",
                position: "absolute", bottom: 0, left: "30%", transform: "translateX(-50%)",
                borderRadius: "4px", marginBottom: 5,
                boxShadow: "0 0 10px rgba(46, 204, 113, 0.5)"
              }}
            >
              Model 4B (3,3 GB)
            </div>
          )}
          {scene3 && (
            <div
              style={{
                width: 80, height: 30, background: "rgb(232,232,232)",
                position: "absolute", bottom: 0, left: "30%", transform: "translateX(-50%)",
                borderRadius: "4px", marginBottom: 5,
                boxShadow: "0 0 10px rgba(46, 204, 113, 0.5)"
              }}
            >
              Model 4B (3,3 GB)
            </div>
          )}
          {scene4 && (
            <div
              style={{
                width: 80, height: 30, background: "rgb(26,58,26)",
                position: "absolute", bottom: 0, left: "30%", transform: "translateX(-50%)",
                borderRadius: "4px", marginBottom: 5
              }}
            >
              Model 4B (3,3 GB)
            </div>
          )}
          {scene2 && (
            <div
              style={{
                position: "absolute", bottom: 5, right: 5,
                fontSize: 10, color: "rgb(255,255,255)", textShadow: "0 0 2px rgb(51,51,51)"
              }}
            >
              29% GPU / 71% CPU
            </div>
          )}
          {scene3 && (
            <div
              style={{
                position: "absolute", bottom: 5, right: 5,
                fontSize: 10, color: "rgb(255,255,255)", textShadow: "0 0 2px rgb(51,51,51)"
              }}
            >
              29% GPU / 71% CPU
            </div>
          )}
          {scene3 && (
            <div
              style={{
                position: "absolute", bottom: 5, right: 30,
                fontSize: 10, color: "rgb(255,95,87)", textShadow: "0 0 2px rgb(51,51,51)"
              }}
            >
              ±9 token/detik
            </div>
          )}
        </div>

        {/* Right: RAM container */}
        <div
          style={{
            width: 280, height: 100, background: "rgb(26,61,92)", border: "2px solid rgb(52,152,219)",
            borderRadius: "8px", position: "relative", overflow: "hidden", marginLeft: "20px"
          }}
        >
          <div style={{ padding: "8px" }}>
            <div style={{ fontSize: 12, color: "rgb(52,152,219)", marginBottom: 4 }}>RAM</div>
            <div style={{ fontSize: 10, color: "rgb(255,255,255)" }}>16 GB</div>
          </div>
          {/* Render model block based on scene */}
          {scene2 && (
            <div
              style={{
                width: 80, height: 30, background: "rgb(232,232,232)",
                position: "absolute", bottom: 0, left: "70%", transform: "translateX(-50%)",
                borderRadius: "4px", marginBottom: 5,
                boxShadow: "0 0 10px rgba(52, 152, 219, 0.5)"
              }}
            >
              Model 4B spill
            </div>
          )}
          {scene3 && (
            <div
              style={{
                width: 220, height: 30, background: "rgb(232,232,232)",
                position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)",
                borderRadius: "4px", marginBottom: 5,
                boxShadow: "0 0 15px rgba(52, 152, 219, 0.5)"
              }}
            >
              Model 30B (25 GB) - Meluai RAM
            </div>
          )}
          {scene4 && (
            <div
              style={{
                width: 220, height: 30, background: "rgb(26,61,92)",
                position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)",
                borderRadius: "4px", marginBottom: 5
              }}
            >
              Model 30B (25 GB) - Meluai RAM
            </div>
          )}
        </div>
      </div>

      {/* Scene 3: Laptop vibrating + cross mark */}
      {scene3 && (
        <div
          style={{
            position: "absolute", bottom: 180, left: "50%", transform: "translateX(-50%)",
            animation: "shake 0.4s ease-in-out infinite"
          }}
        >
          <svg width="80" height="60" style={{ color: "rgb(255,95,87)" }}>
            <path d="M10 10 L30 30 M30 10 L10 30" stroke="rgb(255,95,87)" strokeWidth={3} />
          </svg>
          <div style={{ marginTop: 4, fontSize: 14, color: "rgb(255,95,87)" }}>Kehabisan memori</div>
        </div>
      )}

      {/* Cloud scene - Scene 4 */}
      {scene4 && (
        <div
          style={{
            position: "absolute", top: 200, left: "50%", transform: "translateX(-50%)",
            fontSize: 24, color: "rgb(125,211,247)", background: "rgb(13,71,161)",
            padding: "12px 24px", borderRadius: "8px", marginBottom: 20
          }}
        >
          Cloud
        </div>
      )}

      {/* Falling model blocks - left position calculated from frame */}
      {scene2 && (
        <div
          style={{
            position: "relative", width: "100%", height: "200px", marginTop: "40px",
            overflow: "visible"
          }}
        >
          {/* Model 4B block falling into VRAM */}
          <div
            style={{
              position: "absolute", width: 80, height: 30, background: "rgb(52,152,219)",
              left: modelLeft,
              bottom: 0, borderRadius: "4px", color: "rgb(255,255,255)", fontSize: 11,
              textAlign: "center", lineHeight: "30px"
            }}
          >
            Model 4B (3,3 GB)
          </div>
        </div>
      )}

      {/* Speedometer in scene 2 */}
      {scene2 && (
        <div
          style={{
            position: "absolute", bottom: 150, left: "50%", transform: "translateX(-50%)",
            width: 100, height: 100, border: "2px solid rgb(204,204,204)",
            borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 12, color: "rgb(85,85,85)"
          }}
        >
          <div>{Math.round(interpolate(f, [90, 210], [12, 9], spring))} token/detik</div>
        </div>
      )}
    </div>
  );
};