import React from "react";

export const DeskEnvironment: React.FC = () => {
  return (
    <group>
      {/* Dinding belakang studio 3D */}
      <mesh position={[0, 1.8, -2.4]} receiveShadow>
        <planeGeometry args={[14, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} metalness={0.05} />
      </mesh>

      {/* Cahaya lembut penghangat dinding belakang */}
      <pointLight
        position={[0, 1.7, -1.5]}
        intensity={1.4}
        distance={6}
        color="#6366f1"
      />

      {/* Rak Dinding & Kaktus Mini 3D di Belakang Kanan */}
      <group position={[1.95, 1.28, -2.25]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.95, 0.06, 0.28]} />
          <meshStandardMaterial color="#b45309" roughness={0.6} />
        </mesh>
        {/* Pot terakota */}
        <mesh position={[-0.18, 0.12, 0.02]} castShadow>
          <cylinderGeometry args={[0.1, 0.075, 0.18, 16]} />
          <meshStandardMaterial color="#ea580c" roughness={0.65} />
        </mesh>
        {/* Kaktus hijau bulat */}
        <mesh position={[-0.18, 0.26, 0.02]} castShadow>
          <capsuleGeometry args={[0.068, 0.12, 10, 16]} />
          <meshStandardMaterial color="#22c55e" roughness={0.55} />
        </mesh>
        {/* Buku kecil berdiri di rak */}
        <mesh position={[0.2, 0.15, 0]} rotation={[0, 0, 0.12]} castShadow>
          <boxGeometry args={[0.07, 0.24, 0.18]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.5} />
        </mesh>
        <mesh position={[0.29, 0.14, 0]} rotation={[0, 0, 0.05]} castShadow>
          <boxGeometry args={[0.065, 0.22, 0.18]} />
          <meshStandardMaterial color="#f472b6" roughness={0.5} />
        </mesh>
      </group>

      {/* Lantai bawah di balik meja */}
      <mesh
        position={[0, -1.25, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[14, 10]} />
        <meshStandardMaterial color="#0f172a" roughness={0.95} />
      </mesh>

      {/* Daun Meja Belajar Kayu Hangat */}
      <mesh position={[0, -0.06, 0.15]} receiveShadow castShadow>
        <boxGeometry args={[4.4, 0.12, 2.2]} />
        <meshStandardMaterial color="#c27838" roughness={0.55} metalness={0.08} />
      </mesh>

      {/* List depan meja warna kayu lebih gelap */}
      <mesh position={[0, -0.06, 1.26]} castShadow>
        <boxGeometry args={[4.42, 0.125, 0.03]} />
        <meshStandardMaterial color="#9a5822" roughness={0.6} />
      </mesh>

      {/* Kaki-kaki meja */}
      {[
        [-1.9, -0.68, -0.7],
        [1.9, -0.68, -0.7],
        [-1.9, -0.68, 0.95],
        [1.9, -0.68, 0.95],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]} castShadow receiveShadow>
          <cylinderGeometry args={[0.07, 0.055, 1.15, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.5} />
        </mesh>
      ))}

      {/* Desk Mat gelap modern di tengah meja */}
      <mesh position={[-0.05, 0.006, 0.24]} receiveShadow>
        <boxGeometry args={[2.95, 0.012, 1.48]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} metalness={0.1} />
      </mesh>
      {/* Garis tepi aksen cyan pada Desk Mat */}
      <mesh position={[-0.05, 0.004, 0.24]} receiveShadow>
        <boxGeometry args={[3.0, 0.008, 1.53]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={0.25}
          roughness={0.5}
        />
      </mesh>

      {/* Properti Kiri Belakang: Tumpukan Buku Modul Coding SMK */}
      <group position={[-1.65, 0.0, -0.35]} rotation={[0, 0.28, 0]}>
        {/* Buku bawah (biru) */}
        <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.09, 0.42]} />
          <meshStandardMaterial color="#2563eb" roughness={0.5} />
        </mesh>
        <mesh position={[0.02, 0.045, 0]}>
          <boxGeometry args={[0.53, 0.072, 0.39]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.8} />
        </mesh>
        {/* Buku atas (oranye) */}
        <mesh
          position={[0.02, 0.125, -0.02]}
          rotation={[0, -0.18, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.5, 0.07, 0.38]} />
          <meshStandardMaterial color="#f97316" roughness={0.5} />
        </mesh>
      </group>

      {/* Properti Kanan Belakang: Cangkir Mug Kuning & Pensil */}
      <group position={[1.52, 0.0, -0.28]}>
        {/* Badan Mug */}
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.13, 0.115, 0.32, 24]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.3} metalness={0.1} />
        </mesh>
        {/* Isi Mug gelap */}
        <mesh position={[0, 0.315, 0]}>
          <cylinderGeometry args={[0.112, 0.112, 0.015, 20]} />
          <meshStandardMaterial color="#451a03" roughness={0.4} />
        </mesh>
        {/* Gagang Mug */}
        <mesh position={[0.13, 0.16, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <torusGeometry args={[0.075, 0.022, 12, 24, Math.PI]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.3} />
        </mesh>
        {/* Pulpen / Pensil menyembul */}
        <mesh
          position={[-0.03, 0.28, -0.02]}
          rotation={[0.15, 0, 0.22]}
          castShadow
        >
          <cylinderGeometry args={[0.014, 0.014, 0.34, 12]} />
          <meshStandardMaterial color="#ec4899" roughness={0.4} />
        </mesh>
        <mesh
          position={[0.04, 0.27, 0.02]}
          rotation={[-0.12, 0, -0.18]}
          castShadow
        >
          <cylinderGeometry args={[0.014, 0.014, 0.32, 12]} />
          <meshStandardMaterial color="#22d3ee" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
};
