import React from "react";
import { Composition, staticFile } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { Episode } from "./Episode";

const FPS = 30;
export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Episode"
      component={Episode}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={FPS * 36}
      calculateMetadata={async () => ({
        durationInFrames: Math.ceil((await getAudioDurationInSeconds(staticFile("voice.mp3"))) * FPS) + 100,
      })}
    />
  </>
);
