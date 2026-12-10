import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { WhatIf, WHATIF_DURATION, WHATIF_FPS } from "./WhatIf/WhatIf";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="WhatIf"
        component={WhatIf}
        durationInFrames={WHATIF_DURATION}
        fps={WHATIF_FPS}
        width={1920}
        height={1080}
      />
    </>
  );
};
