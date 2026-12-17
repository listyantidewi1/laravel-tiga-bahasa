import { CalculateMetadataFunction, useCurrentFrame, Composition } from "remotion";

type Props = {};

const calculateMetadata: CalculateMetadataFunction<Props> = () => {
  return {};
};

const interpolate = (value, inMin, inMax, outMin, outMax) => {
  return outMin + (outMax - outMin) * ((value - inMin) / (inMax - inMin));
};

const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const time = frame / 30;

  // Title: "Claude Code Gratis?" appearing letter by letter, starting at 0.5s
  const title = "Claude Code Gratis?";
  const letterDelay = 0.2;
  const titleStart = 0.5;
  const visibleLetters = Math.max(0, Math.min(
    title.length,
    1 + Math.floor((time - titleStart) / letterDelay)
  ));
  const visiblePart = visibleLetters > 0 ? title.substring(0, visibleLetters) : "";

  // Cards: "Lokal", "Cloud", "Berbayar" entering from bottom, starting at 3s
  const cardLabels = ["Lokal", "Cloud", "Berbayar"];
  const cardDelay = 0.5;
  const cardStartBase = 3;
  const cardStates = cardLabels.map((label, i) => {
    const cardStart = cardStartBase + i * cardDelay;
    const age = time - cardStart;
    if (age < 0) {
      return { translateY: 200, opacity: 0, scale: 0.8 };
    }
    const springProgress = Math.min(1, age / 0.8);
    return {
      translateY: interpolate(springProgress, 0, 1, 200, 0),
      opacity: interpolate(springProgress, 0, 1, 0, 1),
      scale: interpolate(springProgress, 0, 1, 0.8, 1),
    };
  });

  // Bar graph: values 21, 2.4, 6 menit, starting at 6s
  const barValues = [21, 2.4, 6];
  const barUnit = "menit";
  const barStart = 6;
  const barHeights = barValues.map((value, i) => {
    const age = time - barStart;
    if (age < 0) return 0;
    const growProgress = Math.min(1, age / 0.5);
    const maxValue = Math.max(...barValues);
    const fullHeight = 150 * (value / maxValue);
    return fullHeight * growProgress;
  });

  // Fade out starting at 9s
  const fadeStart = 9;
  const fadeDuration = 1;
  const fadeProgress = Math.min(1, (time - fadeStart) / fadeDuration);
  const fadeOutValue = 1 - fadeProgress;

  // Gradient background rects
  const bgStart = "#0a0a2e";
  const bgEnd = "#2d006b";

  return (
    <g opacity={fadeOutValue}>
      {/* Gradient background */}
      <rect x={0} y={0} width={1920} height={1080} fill={bgStart} />
      <rect x={0} y={0} width={1920} height={1080} fill={bgEnd} />

      {/* Title at top center */}
      <text
        x={1920 / 2}
        y={80}
        fontSize={80}
        fill="#ffffff"
        textAnchor="middle"
      >
        {visiblePart}
      </text>

      {/* Cards horizontally centered */}
      {cardStates.map((state, i) => (
        <g
          key={i}
          transform={`translate(${(1920 - 280) / 2 + i * 130}, ${state.translateY})`}
          opacity={state.opacity}
          scale={state.scale}
        >
          <rect x={0} y={0} width={200} height={60} rx={8} fill="#1a1a2e" />
          <text
            x={100}
            y={30}
            fontSize={20}
            fill="#ffffff"
            textAnchor="middle"
            verticalAnchor="middle"
          >
            {cardLabels[i]}
          </text>
        </g>
      ))}

      {/* Bar graph */}
      {barHeights.map((height, i) => (
        <g
          key={i}
          transform={`translate(${(1920 - 300) / 2 + i * 120}, ${1080 - height - 100})`}
        >
          <rect width={80} height={height} fill="#e94560" x={-40} />
          <text
            x={0}
            y={-10}
            fontSize={20}
            fill="#ffffff"
            textAnchor="middle"
            verticalAnchor="middle"
          >
            {barValues[i]}
          </text>
          <text
            x={0}
            y={35}
            fontSize={14}
            fill="#ffffff"
            textAnchor="middle"
            verticalAnchor="middle"
          >
            {barUnit}
          </text>
        </g>
      ))}
    </g>
  );
};

export const MyComposition = () => {
  return (
    <Composition
      id="Intro"
      component={React.forwardRef(Intro)}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
      calculateMetadata={calculateMetadata}
    />
  );
};