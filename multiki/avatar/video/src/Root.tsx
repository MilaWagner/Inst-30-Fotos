import React from "react";
import { Composition } from "remotion";
import { AvatarA, AvatarB } from "./Avatar";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="AvatarA" component={AvatarA} width={1024} height={1024} fps={30} durationInFrames={30} />
    <Composition id="AvatarB" component={AvatarB} width={1024} height={1024} fps={30} durationInFrames={30} />
  </>
);
