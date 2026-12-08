import React from "react";
import { Composition, staticFile } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { Episode } from "./Episode";
import { Cover } from "./Tunnel";

const FPS = 30;
export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="Cover" component={Cover} width={1080} height={1920} fps={FPS} durationInFrames={1} />
  <Composition
    id="Episode"
    component={Episode}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={FPS * 32}
    calculateMetadata={async () => ({
      durationInFrames: Math.ceil((await getAudioDurationInSeconds(staticFile("voice.mp3"))) * FPS) + 8,
    })}
  />
  </>
);
