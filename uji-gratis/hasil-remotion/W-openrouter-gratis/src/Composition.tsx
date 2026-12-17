import { CalculateMetadataFunction, Composition, interpolate, spring, Sequence } from "remotion";
import { useState, useEffect } from "react";

type Props = {};

const calculateMetadata: CalculateMetadataFunction<Props> = () => {
  return {};
};

export const WhatIfComposition = () => {
  return (
    <Composition
      id="WhatIfComposition"
      component={WhatIfComponent}
      durationInFrames={450} // 15 detik × 30 fps
      fps={30}
      width={1920}
      height={1080}
      calculateMetadata={calculateMetadata}
    />
  );
};

const WhatIfComponent: React.FC = () => {
  // Frame counter for scene progression
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    // This will be overridden by Remotion's useCurrentFrame during render
    const id = setInterval(() => {
      setFrame((f) => f + 1);
    }, 1000 / 30); // 30 fps
    return () => clearInterval(id);
  }, []);

  // Scene determination based on frame
  let scene = 1;
  if (frame >= 330) scene = 4; // 11-15 seconds
  else if (frame >= 210) scene = 3; // 7-11 seconds
  else if (frame >= 180) scene = 2; // 3-6 seconds
  else scene = 1; // 0-3 seconds

  // Animation states per scene
  const [faceExpression, setFaceExpression] = useState<string>("tidur");
  const [bodyPose, setBodyPose] = useState<string>("relax");
  const [laptopHeat, setLaptopHeat] = useState<number>(0);

  // Update animation states based on scene
  useEffect(() => {
    switch (scene) {
      case 1:
        setFaceExpression("tidur");
        setBodyPose("relax");
        setLaptopHeat(0);
        break;
      case 2:
        setFaceExpression("teking");
        setBodyPose("teking");
        setLaptopHeat(0);
        break;
      case 3:
        setFaceExpression("panik");
        setBodyPose("gerak");
        // Heat builds up over scene 3 (frames 210-330)
        setLaptopHeat((frame - 210) / 120);
        break;
      case 4:
        setFaceExpression("terkejut");
        setBodyPose("mendetik");
        setLaptopHeat(1);
        break;
    }
  }, [scene, frame]);

  // Mouth styles based on expression
  const mouthProps = {
    senang: { width: 25, height: 15, transform: "translateX(-8px) rotate(8deg)" },
    panik: { width: 25, height: 15, transform: "translateX(10px)" },
    kaget: { width: 25, height: 15, transform: "" },
    terkejut: { width: 30, height: 25, transform: "translateX(0)" },
  }[faceExpression] || { width: 25, height: 15, transform: "" };

  return (
    <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden" }}>
      {/* Background - night atmosphere */}
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background:
            scene === 1
              ? "linear-gradient(180deg, #1a0a2e 0%, #0d081a 100%)"
              : scene === 2
              ? "linear-gradient(180deg, #150e35 0%, #0d071a 100%)"
              : scene === 3
              ? "linear-gradient(180deg, #2c0a3e 0%, #1a074d 100%)"
              : "#150e35",
          transition: "background 0.3s",
        }}
      />

      {/* Title at the start */}
      {scene === 1 && (
        <div
          style={{
            position: "absolute",
            top: 100,
            left: "50%",
            transform: "translateX(-50%)",
            color: "white",
            fontFamily: "'Segoe UI', Tahoma, sans-serif",
            fontSize: 100,
            fontWeight: "bold",
            textShadow: "0 0 20px #ffd700",
            letterSpacing: 8,
          }}
        >
          Bagaimana Kalau Laptopmu Bisa Ngoding Sendiri?
        </div>
      )}

      {/* Character - consistent component throughout */}
      <div
        style={{
          position: "absolute",
          width: 300,
          height: 400,
          bottom: 100,
          left: "50%",
          transform: `translateX(-50%) ${bodyPose === "gerak" ? "rotate(-3deg)" : ""}`,
          transition: "transform 0.2s",
        }}
      >
        {/* Head/body base */}
        <div
          style={{
            width: 300,
            height: 400,
            background: scene === 3 ? "#c62828" : "#4a148c",
            borderRadius: "50% 50% 100% 100%",
            position: "relative",
            overflow: "hidden",
            marginBottom: -50,
            transform: `
              scale(${scene === 3 && laptopHeat > 0.8 ? 1.1 : 1})
              ${scene === 3 ? "translateY(-20px)" : ""}
            `,
            transition: "transform 0.1s",
          }}
        >
          {/* Face area */}
          <div
            style={{
              position: "absolute",
              width: 200,
              height: 300,
              background: "#2c1858",
              borderRadius: "0 0 80 80",
              top: 0,
              left: 50,
              overflow: "hidden",
            }}
          >
            {/* Eyes - expressive */}
            <div
              style={{
                position: "absolute",
                width: 50,
                height: 35,
                background: "white",
                borderRadius: 8,
                top: 75,
                left: 65,
                transform: `translateX(${faceExpression === "kaget" ? -25 : faceExpression === "panik" ? 20 : 0}px)`,
                transition: "transform 0.1s",
              }}
            />
            <div
              style={{
                position: "absolute",
                width: 50,
                height: 35,
                background: "white",
                borderRadius: 8,
                top: 75,
                left: 115,
                transform: `translateX(${faceExpression === "kaget" ? 25 : faceExpression === "panik" ? -20 : 0}px)`,
                transition: "transform 0.1s",
              }}
            />
            {/* Mouth */}
            <div
              style={{
                position: "absolute",
                width: mouthProps.width,
                height: mouthProps.height,
                background: "white",
                borderRadius: 5,
                ...(mouthProps.transform && { transform: mouthProps.transform }),
                top: mouthProps.width === 30 ? 140 : 150,
              }}
            />
          </div>

          {/* Antennae or hair indicator */}
          <div
            style={{
              position: "absolute",
              width: 20,
              height: 30,
              background: "#6a1b9a",
              top: -20,
              left: 125,
              borderRadius: 5,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 10,
              height: 15,
              background: "#6a1b9a",
              top: -15,
              left: 135,
              borderRadius: 5,
            }}
          />

          {/* Body details - tube body */}
          <div
            style={{
              position: "absolute",
              width: 80,
              height: 200,
              background: "#311b92",
              borderRadius: 20,
              top: 100,
              left: 110,
            }}
          />

          {/* Arms - can move */}
          <div
            style={{
              position: "absolute",
              width: 35,
              height: 70,
              background: scene === 3 ? "#e53935" : "#4a148c",
              top: 170,
              left: 45,
              borderRadius: 8,
              transform: `translateY(${bodyPose === "gerak" ? -25 : 0}px)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 35,
              height: 70,
              background: scene === 3 ? "#e53935" : "#4a148c",
              top: 170,
              left: 215,
              borderRadius: 8,
              transform: `translateY(${bodyPose === "gerak" ? -25 : 0}px)`,
            }}
          />
        </div>

        {/* Legs */}
        <div
          style={{
            position: "absolute",
            width: 35,
            height: 70,
            background: "#311b92",
            borderRadius: 8,
            bottom: 0,
            left: 70,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 35,
            height: 70,
            background: "#311b92",
            borderRadius: 8,
            bottom: 0,
            right: 70,
          }}
        />
      </div>

      {/* Laptop */}
      <div
        style={{
          position: "absolute",
          bottom: 300,
          left: "50%",
          transform: `translateX(-50%)`,
          width: 400,
          height: 250,
          background: "#2c2c2c",
          borderRadius: 10,
          overflow: "hidden",
          border: "5px solid #424242",
        }}
      >
        {/* Screen */}
        <div
          style={{
            position: "absolute",
            width: 360,
            height: 210,
            top: 10,
            left: 20,
            background:
              scene === 2
                ? "#1a1a1a"
                : scene === 3 && laptopHeat > 0.8
                ? "#ffeb3b"
                : "#000000",
            transition: "background 0.3s",
          }}
        >
          {/* Code appearing on screen - scene 2 */}
          {scene === 2 && (
            <div
              style={{
                position: "absolute",
                top: 30,
                left: 20,
                color: "rgba(0, 255, 0, 0.8)",
                fontFamily: "monospace",
                fontSize: 24,
                lineHeight: 1.6,
                minHeight: 120,
              }}
            >
              console.log('buatkan aplikasi!')
            </div>
          )}

          {/* Laptop body details */}
          <div
            style={{
              position: "absolute",
              width: 300,
              height: 40,
              background: "#424242",
              top: 80,
              left: 30,
              borderRadius: 5,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 200,
              height: 30,
              background: "#424242",
              top: 110,
              left: 50,
              borderRadius: 5,
            }}
          />
        </div>

        {/* Keyboard base */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: 360,
            height: 40,
            background: "#424242",
            borderRadius: "0 0 5 5",
          }}
        >
          {/* Keyboard keys */}
          <div
            style={{
              position: "absolute",
              width: 25,
              height: 25,
              background: "#555",
              left: 20,
              top: 5,
              borderRadius: 5,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 25,
              height: 25,
              background: "#555",
              left: 55,
              top: 5,
              borderRadius: 5,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 25,
              height: 25,
              background: "#555",
              left: 90,
              top: 5,
              borderRadius: 5,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 25,
              height: 25,
              background: "#555",
              left: 125,
              top: 5,
              borderRadius: 5,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 25,
              height: 25,
              background: "#555",
              left: 160,
              top: 5,
              borderRadius: 5,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 25,
              height: 25,
              background: "#555",
              left: 195,
              top: 5,
              borderRadius: 5,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 25,
              height: 25,
              background: "#555",
              left: 195,
              top: 5,
              borderRadius: 5,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 25,
              height: 25,
              background: "#555",
              left: 230,
              top: 5,
              borderRadius: 5,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 40,
              height: 25,
              background: "#555",
              left: 265,
              top: 5,
              borderRadius: 5,
            }}
          />
        </div>
      </div>

      {/* Visual effects per scene */}
      {/* Sleep zzz in scene 1 */}
      {scene === 1 && (
        <div
          style={{
            position: "absolute",
            top: 200,
            left: "50%",
            transform: "translateX(-50%)",
            color: "rgba(255, 255, 255, 0.5)",
            fontSize: 36,
          }}
        >
          Zzz...
        </div>
      )}

      {/* Code lines in scene 2 */}
      {scene === 2 && (
        <div
          style={{
            position: "absolute",
            top: 80,
            left: 20,
            color: "rgba(0, 255, 0, 0.6)",
            fontFamily: "monospace",
            fontSize: 18,
            textShadow: "0 0 10px #00ff00",
          }}
        >
          <span style={{ display: "block", marginBottom: 8 }}>const application = {}</span>
          <span style={{ display: "block", marginBottom: 8 }}>function create() {}</span>
          <span style={{ display: "block", marginBottom: 8 }}>return application</span>
        </div>
      )}

      {/* Heat/smoke effect in scene 3 */}
      {scene === 3 && (
        <>
          {/* Heat waves effect */}
          <div
            style={{
              position: "absolute",
              width: 300,
              height: 250,
              top: -20,
              left: "50%",
              transform: `translateX(-50%) skewY(${laptopHeat * 8}deg)`,
              background: `rgba(255, 100, 0, ${laptopHeat * 0.3})`,
              borderRadius: 10,
              pointerEvents: "none",
            }}
          />
          {/* Smoke puffs */}
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                width: 25,
                height: 25,
                background: `rgba(200, 200, 200, ${0.5 - i * 0.15})`,
                borderRadius: 50,
                top: 100 + i * 18,
                left: 140 + i * 12,
                opacity: 1 - i * 0.3,
              }}
            />
          ))}

          {/* Panicked character with interpolation animation */}
          <div
            style={{
              position: "absolute",
              width: 300,
              height: 400,
              bottom: 100,
              left: "50%",
              transform: `translateX(-50) rotate(${interpolate(frame, [0, 450], [-20, 20])}deg)`,
            }}
          />

          {/* Silly cooling attempt in scene 3 */}
          {laptopHeat > 0.8 && (
            <div
              style={{
                position: "absolute",
                top: 200,
                left: "50%",
                transform: "translateX(-50)",
                color: "white",
                fontSize: 20,
                background: "rgba(0, 0, 0, 0.8)",
                padding: 10,
                borderRadius: 8,
              }}
            >
              Langsung ke kulkas ya biar cepet lendir! 🧊
            </div>
          )}
        </>
      )}

      {/* Punchline in scene 4 */}
      {scene === 4 && (
        <div
          style={{
            position: "absolute",
            top: 200,
            left: "50%",
            transform: "translateX(-50)",
            color: "white",
            fontSize: 30,
            background: "rgba(0, 0, 0, 0.9)",
            padding: 10,
            borderRadius: 8,
            maxWidth: 600,
            textAlign: "center",
          }}
        >
          "Wajar aja deh, cumaingat aja dokumen pentingnya!"
        </div>
      )}

      {scene === 4 && (
        <div
          style={{
            position: "absolute",
            bottom: 100,
            left: "50%",
            transform: "translateX(-50)",
            color: "rgba(255, 255, 255, 0.7)",
            fontSize: 22,
          }}
        >
          Lanjutgan...
        </div>
      )}
    </div>
  );
};