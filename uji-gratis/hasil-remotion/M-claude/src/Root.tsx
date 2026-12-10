import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { DURATION, FPS, HEIGHT, WIDTH } from "./Muat/constants";
import { Muat } from "./Muat/Muat";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="Muat"
        component={Muat}
        durationInFrames={DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
