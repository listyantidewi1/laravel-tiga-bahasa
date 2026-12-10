import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { WhatIf } from "./WhatIf";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="WhatIf"
        component={WhatIf}
        durationInFrames={450}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
