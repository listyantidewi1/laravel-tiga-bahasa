import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { Muat } from "./Muat";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="Muat"
        component={Muat}
        durationInFrames={450}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
