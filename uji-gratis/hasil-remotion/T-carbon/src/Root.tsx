import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { Lucu3D } from "./Lucu3D/Lucu3D";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Lucu3D"
        component={Lucu3D}
        durationInFrames={240}
        fps={30}
        width={1920}
        height={1080}
      />
      <MyComposition />
    </>
  );
};
