import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { WhatIfVideo } from "./whatif/WhatIf";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="WhatIf"
        component={WhatIfVideo}
        durationInFrames={450}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
