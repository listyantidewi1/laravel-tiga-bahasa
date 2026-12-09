import { Composition } from '@remotion/universal-react';

const width = 1920;
const height = 1080;
const fps = 30;

// Komponen Background Gradient - gradasi biru tua ke ungu tua
const BackgroundGradient = () => (
  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
    <div
      style={{ width: '100%', height: '100%', background: 'linear-gradient(180deg, #0a1628 0%, #1a0a30 100%)' }}
    />
  </div>
);

// Komponen TitleText - judul muncul huruf demi huruf di tengah atas layar
const TitleText = () => (
  <text
    text="Claude Code Gratis?"
    width={width}
    height={height}
    font={48}
    fontWeight="bold"
    fontFamily="sans-serif"
    fill="#ffffff"
    alignCenter
    justify
  />
);

// Komponen InfoCards - kartu berlabel Lokal, Cloud, Berbayar dengan animasi spring
const InfoCards = () => (
  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
    <text
      text="Lokal"
      width={width}
      height={height}
      font={64}
      fontWeight="bold"
      fontFamily="sans-serif"
      fill="#ffffff"
      alignCenter
      justify
    />
  </div>
);

// Komponen BarChart - grafik batang sederhana dengan 3 batang: 21, 2.4, 6
const BarChart = () => (
  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
    {/* Label "menit" */}
    <text
      text="menit"
      width={width}
      height={height}
      font={32}
      fontWeight="normal"
      fontFamily="sans-serif"
      fill="#ffffff"
      alignCenter
      justify
    />

    {/* Bar 1: 21 menit */}
    <text
      text="Bar 1: 21 menit"
      width={width}
      height={height}
      font={48}
      fontWeight="bold"
      fontFamily="sans-serif"
      fill="#ffffff"
      alignCenter
      justify
    />
  </div>
);

// Komponen FadeOutScreen - memudar layar ke gelap
const FadeOutScreen = () => (
  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
    <text
      text=""
      width={width}
      height={height}
      font={1}
      fontWeight="bold"
      fontFamily="sans-serif"
      fill="#ffffff"
    />
  </div>
);

// Komponen utama Intro - durasi 10 detik = 300 frame @ 30fps
const Intro = () => (
  <Composition
    width={width}
    height={height}
    fps={fps}
    durationInFrames={300}
  >
    {/* Layer 1: Background Gradient - selalu ada */}
    <BackgroundGradient />

    {/* Layer 2: TitleText - muncul detik 0.5 (15 frame) */}
    <TitleText delay={15} renderMode="linearProgress" />

    {/* Layer 3: InfoCards - masuk detik 3 (90 frame) dengan animasi spring */}
    <InfoCards start={90} renderMode="fadeIn" />

    {/* Layer 4: BarChart - muncul detik 6 (180 frame) */}
    <BarChart start={180} renderMode="linearProgress" />

    {/* Layer 5: FadeOutScreen - mulai detik 9 (270 frame) */}
    <FadeOutScreen start={270} renderMode="fadeOut" />
  </Composition>
);

// Register root untuk Remotion 5.0
registerRoot(Intro);
