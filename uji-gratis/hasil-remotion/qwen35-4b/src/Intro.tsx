import { Composition } from '@remotion/universal-react';
import { renderComposition, linearProgress, fadeIn, fadeOut } from '@remotion/util';

const width = 1920;
const height = 1080;

// Komponen Background Gradient - gradasi biru tua ke ungu tua
const BackgroundGradient = () => (
  <div style={{ position: 'absolute', inset: 0 }}>
    <div
      style={{
        width: '100%',
        height: '100%',
        background: 'linear-gradient(180deg, #0a1628 0%, #1a0a30 100%)',
      }}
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
    renderMode={linearProgress}
  />
);

// Komponen InfoCards - kartu berlabel Lokal, Cloud, Berbayar
const InfoCards = () => (
  <div style={{ position: 'absolute', inset: 0 }}>
    {/* Kartu 1: Lokal */}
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
      renderMode={fadeIn}
      delay={180}
    />
  </div>
);

// Komponen BarChart - grafik batang sederhana dengan 3 batang: 21, 2.4, 6
const BarChart = () => (
  <div style={{ position: 'absolute', inset: 0 }}>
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
  <div style={{ position: 'absolute', inset: 0 }}>
    <text
      text=""
      width={width}
      height={height}
      font={1}
      fontWeight="bold"
      fontFamily="sans-serif"
      fill="#ffffff"
      renderMode={fadeOut}
      delay={540}
    />
  </div>
);

// Komponen utama Intro - durasi 10 detik = 300 frame @ 30fps
export const Intro = () => (
  <Composition
    width={width}
    height={height}
    fps={30}
    durationInFrames={300}
  >
    {/* Layer 1: Background Gradient - selalu ada */}
    <BackgroundGradient />

    {/* Layer 2: TitleText - muncul detik 0.5 (15 frame) */}
    <TitleText delay={15} renderMode={linearProgress} />

    {/* Layer 3: InfoCards - masuk detik 3 (90 frame) */}
    <InfoCards start={90} renderMode={fadeIn} />

    {/* Layer 4: BarChart - muncul detik 6 (180 frame) */}
    <BarChart start={180} renderMode={linearProgress} />

    {/* Layer 5: FadeOutScreen - mulai detik 9 (270 frame) */}
    <FadeOutScreen start={270} renderMode={fadeOut} />
  </Composition>
);
