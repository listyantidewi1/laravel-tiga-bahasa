import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const CuteRobot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isTyping = frame < 90;
  const isShocked = frame >= 90 && frame < 165;
  const isFixing = frame >= 165 && frame < 186;
  const isDancing = frame >= 186;

  // === POSISI & LOMPATAN ROBOT ===
  let posX = 0.1;
  let posY = 0.015;
  let posZ = 0.25;
  let bodyRotY = -1.12;
  let bodyRotZ = 0;
  let bodyRotX = 0;

  if (isTyping) {
    // Membal-membal senang tepat di depan keyboard laptop
    posY = 0.015 + Math.abs(Math.sin(frame * 0.38)) * 0.035;
    bodyRotY = -1.12 + Math.sin(frame * 0.22) * 0.05;
    bodyRotZ = Math.sin(frame * 0.38) * 0.045;
    bodyRotX = 0.1; // Sedikit condong ke arah keyboard laptop
  } else if (isShocked) {
    // Geser ke kanan & menghadap kamera saat terpental kaget
    const moveSide = spring({
      frame: frame - 90,
      fps,
      config: { damping: 13, stiffness: 120 },
    });
    posX = interpolate(moveSide, [0, 1], [0.1, 0.58]);
    posZ = interpolate(moveSide, [0, 1], [0.25, 0.28]);
    bodyRotY = interpolate(moveSide, [0, 1], [-1.12, -0.22]);

    // Lompatan tinggi pertama (90-120) + pantulan kedua (120-144)
    let jumpOffset = 0;
    if (frame < 120) {
      const t = (frame - 90) / 30;
      jumpOffset = Math.sin(t * Math.PI) * 0.58;
    } else if (frame < 144) {
      const t = (frame - 120) / 24;
      jumpOffset = Math.sin(t * Math.PI) * 0.25;
    } else {
      // Gemetar panik di atas meja
      jumpOffset = Math.abs(Math.sin(frame * 1.6)) * 0.03;
    }
    posY = 0.015 + jumpOffset;
    bodyRotZ = Math.sin((frame - 90) * 1.3) * 0.09;
    bodyRotX = frame < 120 ? -0.1 : 0;
  } else if (isFixing) {
    // Frame 165-185: Mengambil ancang-ancang lalu melompat menempelkan titik koma ke layar
    if (frame < 173) {
      const prep = (frame - 165) / 8;
      posX = interpolate(prep, [0, 1], [0.58, 0.46]);
      posZ = 0.28;
      posY = 0.015 + Math.sin(prep * Math.PI) * 0.05;
      bodyRotY = interpolate(prep, [0, 1], [-0.22, -0.55]);
    } else {
      const leap = (frame - 173) / 13;
      posX = interpolate(leap, [0, 0.85, 1], [0.46, 0.08, 0.22]);
      posZ = interpolate(leap, [0, 0.85, 1], [0.28, 0.22, 0.26]);
      posY = 0.015 + Math.sin(leap * Math.PI) * 0.34;
      bodyRotY = interpolate(leap, [0, 0.8, 1], [-0.55, -0.88, -0.5]);
      bodyRotX = interpolate(leap, [0, 0.7, 1], [0, 0.16, 0]);
    }
  } else if (isDancing) {
    // Frame 186-239: Kembali ke kanan meja dan berjoget heboh menghadap kamera
    const settle = spring({
      frame: frame - 186,
      fps,
      config: { damping: 12, stiffness: 140 },
    });
    const danceTime = (frame - 186) * 0.42;
    posX =
      interpolate(settle, [0, 1], [0.22, 0.56]) + Math.sin(danceTime) * 0.07;
    posZ = 0.28;
    posY = 0.015 + Math.abs(Math.sin(danceTime * 2)) * 0.14;
    bodyRotY = -0.16 + Math.sin(danceTime) * 0.34;
    bodyRotZ = Math.sin(danceTime) * 0.15;
    bodyRotX = Math.sin(danceTime * 2) * 0.06;
  }

  // === KEPALA ROBOT (TERMASUK PUTARAN 360 DERAJAT SAAT KAGET!) ===
  let headRotY = 0;
  let headRotX = 0;
  let headRotZ = 0;

  if (isTyping) {
    headRotY = 0.56 + Math.sin(frame * 0.24) * 0.09; // Menoleh ke arah layar & kamera
    headRotX = 0.05 + Math.sin(frame * 0.76) * 0.055; // Manggut-manggut ceria
    headRotZ = Math.sin(frame * 0.38) * 0.05;
  } else if (isShocked) {
    // Kepala berputar 2 putaran penuh (4 * PI rad) dengan easing mulus!
    const spinProgress = interpolate(frame, [91, 148], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    headRotY = spinProgress * Math.PI * 4;
    headRotZ =
      frame >= 145
        ? Math.sin((frame - 145) * 0.8) * 0.14
        : Math.sin(frame * 0.9) * 0.08;
    headRotX = -0.06;
  } else if (isFixing) {
    headRotY = 0.25;
    headRotX = -0.08;
  } else if (isDancing) {
    const danceTime = (frame - 186) * 0.42;
    headRotY = Math.sin(danceTime) * 0.22;
    headRotZ = -Math.sin(danceTime) * 0.14;
    headRotX = -0.05 + Math.abs(Math.sin(danceTime * 2)) * 0.1;
  }

  // === GERAKAN LENGAN KIRI & KANAN ===
  // Catatan: lengan menggantung ke -Y. Rotasi X negatif mengayunkan lengan ke depan (+Z) dan atas (+Y).
  let leftArmRotX = -1.18;
  let rightArmRotX = -1.18;
  let leftArmRotZ = -0.12;
  let rightArmRotZ = 0.12;

  if (isTyping) {
    // Mengetik cepat bergantian di atas tombol keyboard laptop
    leftArmRotX = -1.2 + Math.sin(frame * 1.55) * 0.26;
    rightArmRotX = -1.2 - Math.sin(frame * 1.55) * 0.26;
    leftArmRotZ = -0.08 + Math.cos(frame * 0.8) * 0.06;
    rightArmRotZ = 0.08 + Math.sin(frame * 0.8) * 0.06;
  } else if (isShocked) {
    // Kedua tangan terangkat tinggi ke atas kepala sambil gemetar panik!
    const raise = spring({
      frame: frame - 90,
      fps,
      config: { damping: 9, stiffness: 200 },
    });
    const baseRaise = interpolate(raise, [0, 1], [-1.2, -2.75]);
    leftArmRotX = baseRaise + Math.sin(frame * 2.1) * 0.18;
    rightArmRotX = baseRaise - Math.sin(frame * 2.1) * 0.18;
    leftArmRotZ = -0.45 - Math.sin(frame * 1.8) * 0.12;
    rightArmRotZ = 0.45 + Math.sin(frame * 1.8) * 0.12;
  } else if (isFixing) {
    // Memegang dan menempelkan titik koma raksasa ke layar laptop
    const push = interpolate(frame, [173, 184], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    leftArmRotX = interpolate(push, [0, 1], [-1.55, -2.05]);
    rightArmRotX = interpolate(push, [0, 1], [-1.55, -2.05]);
    leftArmRotZ = interpolate(push, [0, 1], [0.18, 0.05]);
    rightArmRotZ = interpolate(push, [0, 1], [-0.18, -0.05]);
  } else if (isDancing) {
    // Tarian kemenangan: pompa tangan bergantian ke udara!
    const danceTime = (frame - 186) * 0.42;
    leftArmRotX = -2.35 + Math.sin(danceTime * 2) * 0.65;
    rightArmRotX = -2.35 - Math.sin(danceTime * 2) * 0.65;
    leftArmRotZ = -0.42 + Math.cos(danceTime) * 0.22;
    rightArmRotZ = 0.42 + Math.cos(danceTime) * 0.22;
  }

  // === GERAKAN KAKI ===
  let leftLegRotX = 0;
  let rightLegRotX = 0;
  if (isShocked && frame < 144) {
    leftLegRotX = -0.35 + Math.sin(frame * 1.5) * 0.25;
    rightLegRotX = 0.25 - Math.sin(frame * 1.5) * 0.25;
  } else if (isDancing) {
    const danceTime = (frame - 186) * 0.42;
    leftLegRotX = Math.sin(danceTime * 2) * 0.42;
    rightLegRotX = -Math.sin(danceTime * 2) * 0.42;
  }

  // === EKSPRESI MATA & LAMPU ===
  const isBlink =
    isTyping &&
    ((frame >= 28 && frame <= 32) || (frame >= 66 && frame <= 70));
  const blinkScaleY = isBlink ? 0.12 : 1;
  const eyeLookX = isTyping ? Math.sin(frame * 0.3) * 0.024 : 0;

  const antennaColor = isShocked
    ? "#ef4444"
    : isDancing
      ? "#4ade80"
      : isFixing
        ? "#facc15"
        : "#22d3ee";

  // Ukuran bayangan di meja mengecil saat robot melompat tinggi
  const heightAboveDesk = Math.max(0, posY - 0.015);
  const shadowScale = interpolate(heightAboveDesk, [0, 0.65], [1, 0.45], {
    extrapolateRight: "clamp",
  });

  return (
    <>
      {/* Bayangan lembut tepat di bawah robot di atas permukaan meja */}
      <mesh
        position={[posX, 0.016, posZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[shadowScale, shadowScale, 1]}
      >
        <circleGeometry args={[0.27, 28]} />
        <meshBasicMaterial
          color="#090d16"
          transparent
          opacity={0.45 * shadowScale}
        />
      </mesh>

      <group
        position={[posX, posY, posZ]}
        rotation={[bodyRotX, bodyRotY, bodyRotZ]}
      >
        {/* === KAKI KIRI & KANAN === */}
        <group position={[-0.12, 0.2, 0]} rotation={[leftLegRotX, 0, 0]}>
          <mesh position={[0, -0.09, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.048, 0.16, 16]} />
            <meshStandardMaterial
              color="#475569"
              roughness={0.4}
              metalness={0.5}
            />
          </mesh>
          {/* Sepatu bulat oranye */}
          <mesh position={[0, -0.17, 0.03]} scale={[1, 0.72, 1.35]} castShadow>
            <sphereGeometry args={[0.075, 20, 20]} />
            <meshStandardMaterial color="#fb923c" roughness={0.35} />
          </mesh>
        </group>

        <group position={[0.12, 0.2, 0]} rotation={[rightLegRotX, 0, 0]}>
          <mesh position={[0, -0.09, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.048, 0.16, 16]} />
            <meshStandardMaterial
              color="#475569"
              roughness={0.4}
              metalness={0.5}
            />
          </mesh>
          <mesh position={[0, -0.17, 0.03]} scale={[1, 0.72, 1.35]} castShadow>
            <sphereGeometry args={[0.075, 20, 20]} />
            <meshStandardMaterial color="#fb923c" roughness={0.35} />
          </mesh>
        </group>

        {/* === BADAN ROBOT KECIL === */}
        <group position={[0, 0.42, 0]}>
          {/* Torso utama biru cerah */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.44, 0.38, 0.32]} />
            <meshStandardMaterial
              color="#38bdf8"
              roughness={0.28}
              metalness={0.15}
            />
          </mesh>
          {/* Pembulat atas & samping badan */}
          <mesh position={[0, 0.19, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.16, 0.16, 0.438, 20]} />
            <meshStandardMaterial
              color="#38bdf8"
              roughness={0.28}
              metalness={0.15}
            />
          </mesh>

          {/* Panel perut putih-krem dengan lampu status mood */}
          <mesh position={[0, -0.01, 0.164]}>
            <boxGeometry args={[0.3, 0.22, 0.015]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.35} />
          </mesh>
          {/* Indikator lampu dada */}
          <mesh position={[0, 0.01, 0.175]}>
            <sphereGeometry args={[0.048, 20, 20]} />
            <meshStandardMaterial
              color={antennaColor}
              emissive={antennaColor}
              emissiveIntensity={1.1}
            />
          </mesh>

          {/* === LENGAN KIRI (sisi -X lokal robot) === */}
          <group
            position={[-0.26, 0.11, 0]}
            rotation={[leftArmRotX, 0, leftArmRotZ]}
          >
            {/* Sendi bahu */}
            <mesh castShadow>
              <sphereGeometry args={[0.062, 16, 16]} />
              <meshStandardMaterial color="#fb923c" roughness={0.35} />
            </mesh>
            {/* Batang lengan */}
            <mesh position={[0, -0.17, 0]} castShadow>
              <capsuleGeometry args={[0.042, 0.24, 10, 16]} />
              <meshStandardMaterial
                color="#e2e8f0"
                roughness={0.35}
                metalness={0.3}
              />
            </mesh>
            {/* Tangan bundar imut */}
            <mesh position={[0, -0.34, 0]} castShadow>
              <sphereGeometry args={[0.068, 18, 18]} />
              <meshStandardMaterial color="#fb923c" roughness={0.3} />
            </mesh>
          </group>

          {/* === LENGAN KANAN (sisi +X lokal robot) === */}
          <group
            position={[0.26, 0.11, 0]}
            rotation={[rightArmRotX, 0, rightArmRotZ]}
          >
            <mesh castShadow>
              <sphereGeometry args={[0.062, 16, 16]} />
              <meshStandardMaterial color="#fb923c" roughness={0.35} />
            </mesh>
            <mesh position={[0, -0.17, 0]} castShadow>
              <capsuleGeometry args={[0.042, 0.24, 10, 16]} />
              <meshStandardMaterial
                color="#e2e8f0"
                roughness={0.35}
                metalness={0.3}
              />
            </mesh>
            <mesh position={[0, -0.34, 0]} castShadow>
              <sphereGeometry args={[0.068, 18, 18]} />
              <meshStandardMaterial color="#fb923c" roughness={0.3} />
            </mesh>
          </group>
        </group>

        {/* === LEHER === */}
        <mesh position={[0, 0.65, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.095, 0.09, 18]} />
          <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.5} />
        </mesh>

        {/* === KEPALA ROBOT EKSPRESIF === */}
        <group
          position={[0, 0.91, 0]}
          rotation={[headRotX, headRotY, headRotZ]}
        >
          {/* Kotak kepala utama biru cerah */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.58, 0.44, 0.42]} />
            <meshStandardMaterial
              color="#38bdf8"
              roughness={0.25}
              metalness={0.15}
            />
          </mesh>
          {/* Atap kepala agak cembung */}
          <mesh position={[0, 0.22, 0]} scale={[1, 0.25, 0.95]}>
            <sphereGeometry args={[0.28, 24, 16]} />
            <meshStandardMaterial color="#7dd3fc" roughness={0.3} />
          </mesh>

          {/* Telinga Headphone Oranye Kiri & Kanan (membuat putaran kepala 360° makin jelas!) */}
          <mesh
            position={[-0.31, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.105, 0.105, 0.06, 20]} />
            <meshStandardMaterial color="#fb923c" roughness={0.3} />
          </mesh>
          <mesh
            position={[0.31, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.105, 0.105, 0.06, 20]} />
            <meshStandardMaterial color="#fb923c" roughness={0.3} />
          </mesh>

          {/* Detail Panel Belakang Kepala (terlihat saat kepala berputar!) */}
          <mesh position={[0, 0, -0.214]}>
            <boxGeometry args={[0.34, 0.22, 0.012]} />
            <meshStandardMaterial color="#0284c7" roughness={0.4} />
          </mesh>
          <mesh position={[-0.08, 0, -0.222]}>
            <sphereGeometry args={[0.03, 12, 12]} />
            <meshStandardMaterial
              color="#facc15"
              emissive="#eab308"
              emissiveIntensity={0.8}
            />
          </mesh>
          <mesh position={[0.08, 0, -0.222]}>
            <sphereGeometry args={[0.03, 12, 12]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0ea5e9"
              emissiveIntensity={0.8}
            />
          </mesh>

          {/* Antena di Atas Kepala */}
          <group
            position={[0, 0.24, 0]}
            rotation={[
              0,
              0,
              isShocked
                ? Math.sin(frame * 2.6) * 0.22
                : Math.sin(frame * 0.35) * 0.09,
            ]}
          >
            <mesh position={[0, 0.065, 0]} castShadow>
              <cylinderGeometry args={[0.02, 0.026, 0.13, 12]} />
              <meshStandardMaterial
                color="#cbd5e1"
                roughness={0.3}
                metalness={0.6}
              />
            </mesh>
            <mesh position={[0, 0.145, 0]}>
              <sphereGeometry args={[0.056, 20, 20]} />
              <meshStandardMaterial
                color={antennaColor}
                emissive={antennaColor}
                emissiveIntensity={isShocked ? 1.6 : 1.1}
              />
            </mesh>
          </group>

          {/* LAYAR WAJAH GELAP DI DEPAN KEPALA */}
          <mesh position={[0, -0.01, 0.212]}>
            <boxGeometry args={[0.48, 0.34, 0.016]} />
            <meshStandardMaterial color="#0f172a" roughness={0.18} />
          </mesh>

          {/* === WAJAH & MATA EKSPRESIF === */}
          <group position={[0, -0.01, 0.224]}>
            {/* MODE 1 & 3A: MATA OVAL CERIA / FOKUS (Mengetik & Memperbaiki) */}
            {(isTyping || isFixing) && (
              <>
                {[-0.12, 0.12].map((ex, idx) => (
                  <group
                    key={idx}
                    position={[ex + eyeLookX, 0.035, 0]}
                    scale={[1, blinkScaleY, 1]}
                  >
                    {/* Iris bercahaya */}
                    <mesh scale={[1, 1.25, 0.35]}>
                      <sphereGeometry args={[0.062, 24, 24]} />
                      <meshStandardMaterial
                        color={isFixing ? "#fde047" : "#22d3ee"}
                        emissive={isFixing ? "#eab308" : "#06b6d4"}
                        emissiveIntensity={1.2}
                      />
                    </mesh>
                    {/* Bintik kilau putih (catchlight) */}
                    {!isBlink && (
                      <mesh position={[0.022, 0.03, 0.024]}>
                        <sphereGeometry args={[0.02, 14, 14]} />
                        <meshBasicMaterial color="#ffffff" />
                      </mesh>
                    )}
                  </group>
                ))}

                {/* Alis Ekspresif */}
                <mesh
                  position={[-0.12, 0.13, 0.004]}
                  rotation={[0, 0, isFixing ? -0.18 : 0.12]}
                >
                  <boxGeometry args={[0.1, 0.022, 0.01]} />
                  <meshBasicMaterial
                    color={isFixing ? "#fde047" : "#67e8f9"}
                  />
                </mesh>
                <mesh
                  position={[0.12, 0.13, 0.004]}
                  rotation={[0, 0, isFixing ? 0.18 : -0.12]}
                >
                  <boxGeometry args={[0.1, 0.022, 0.01]} />
                  <meshBasicMaterial
                    color={isFixing ? "#fde047" : "#67e8f9"}
                  />
                </mesh>

                {/* Mulut Senyum Manis */}
                <mesh
                  position={[0, -0.065, 0.004]}
                  rotation={[0, 0, Math.PI]}
                >
                  <torusGeometry args={[0.055, 0.014, 12, 24, Math.PI]} />
                  <meshBasicMaterial
                    color={isFixing ? "#fde047" : "#22d3ee"}
                  />
                </mesh>

                {/* Pipi Merona */}
                <mesh position={[-0.18, -0.055, 0.002]}>
                  <circleGeometry args={[0.032, 16]} />
                  <meshBasicMaterial
                    color="#f472b6"
                    transparent
                    opacity={0.65}
                  />
                </mesh>
                <mesh position={[0.18, -0.055, 0.002]}>
                  <circleGeometry args={[0.032, 16]} />
                  <meshBasicMaterial
                    color="#f472b6"
                    transparent
                    opacity={0.65}
                  />
                </mesh>
              </>
            )}

            {/* MODE 2: MATA MELOTOT KAGET PANIK (Saat Error!) */}
            {isShocked && (
              <>
                {[-0.125, 0.125].map((ex, idx) => {
                  const jitterX = Math.sin(frame * 3.4 + idx) * 0.01;
                  const jitterY = Math.cos(frame * 3.9 + idx) * 0.01;
                  return (
                    <group key={idx} position={[ex + jitterX, 0.04 + jitterY, 0]}>
                      {/* Lingkaran merah panik di tepi luar mata */}
                      <mesh position={[0, 0, 0.002]}>
                        <ringGeometry args={[0.066, 0.086, 28]} />
                        <meshBasicMaterial color="#ef4444" />
                      </mesh>
                      {/* Putih mata membelalak lebar */}
                      <mesh>
                        <circleGeometry args={[0.068, 28]} />
                        <meshBasicMaterial color="#fef9c3" />
                      </mesh>
                      {/* Pupil kecil gemetar kaget */}
                      <mesh position={[jitterX * 0.8, jitterY * 0.8, 0.005]}>
                        <circleGeometry args={[0.025, 20]} />
                        <meshBasicMaterial color="#0f172a" />
                      </mesh>
                    </group>
                  );
                })}

                {/* Alis terangkat tinggi miring kaget */}
                <mesh
                  position={[-0.13, 0.145, 0.005]}
                  rotation={[0, 0, 0.34]}
                >
                  <boxGeometry args={[0.11, 0.024, 0.01]} />
                  <meshBasicMaterial color="#fca5a5" />
                </mesh>
                <mesh
                  position={[0.13, 0.145, 0.005]}
                  rotation={[0, 0, -0.34]}
                >
                  <boxGeometry args={[0.11, 0.024, 0.01]} />
                  <meshBasicMaterial color="#fca5a5" />
                </mesh>

                {/* Mulut bulat 'O' menganga kaget */}
                <mesh
                  position={[0, -0.09, 0.004]}
                  scale={[1, 1.25 + Math.sin(frame * 1.8) * 0.15, 1]}
                >
                  <torusGeometry args={[0.042, 0.014, 12, 24]} />
                  <meshBasicMaterial color="#f87171" />
                </mesh>
              </>
            )}

            {/* MODE 3B: MATA MELENGKUNG BAHAGIA '^ ^' SAAT BERJOGET */}
            {isDancing && (
              <>
                {[-0.12, 0.12].map((ex, idx) => (
                  <mesh key={idx} position={[ex, 0.025, 0.004]}>
                    <torusGeometry args={[0.058, 0.018, 12, 24, Math.PI]} />
                    <meshBasicMaterial color="#4ade80" />
                  </mesh>
                ))}

                {/* Senyum lebar gembira */}
                <mesh
                  position={[0, -0.055, 0.004]}
                  rotation={[0, 0, Math.PI]}
                >
                  <torusGeometry args={[0.072, 0.016, 12, 24, Math.PI]} />
                  <meshBasicMaterial color="#fde047" />
                </mesh>

                {/* Pipi merona cerah bahagia */}
                <mesh position={[-0.185, -0.045, 0.003]}>
                  <circleGeometry args={[0.04, 18]} />
                  <meshBasicMaterial
                    color="#f472b6"
                    transparent
                    opacity={0.85}
                  />
                </mesh>
                <mesh position={[0.185, -0.045, 0.003]}>
                  <circleGeometry args={[0.04, 18]} />
                  <meshBasicMaterial
                    color="#f472b6"
                    transparent
                    opacity={0.85}
                  />
                </mesh>
              </>
            )}
          </group>
        </group>
      </group>
    </>
  );
};
