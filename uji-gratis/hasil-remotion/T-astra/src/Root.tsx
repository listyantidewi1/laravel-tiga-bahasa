import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { Lucu3D } from "./Lucu3D";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="Lucu3D"
        component={Lucu3D}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={240}
      />
    </>
  );
};
