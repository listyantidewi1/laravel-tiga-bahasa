import { Composition } from "remotion";
import { Intro } from "./Intro/Intro";

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Intro"
      component={Intro}
      durationInFrames={10 * FPS}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
};
