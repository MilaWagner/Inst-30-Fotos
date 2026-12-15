import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { SceneStart } from "../../../kit/Ctx";
import { makeSubs } from "../../../kit/Subs";
import timings from "./timings.json";
import { ORDER, EVENTS, KW } from "./Scenes";

const FPS = 30;
const Subs = makeSubs((timings as any).words, KW);
export const Episode: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Audio src={staticFile("voice.mp3")} />
    {EVENTS.map((e, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(e.t * FPS))} layout="none">
        <Audio src={staticFile(`sfx/${e.f}.ogg`)} volume={e.vol * 0.5} />
      </Sequence>
    ))}
    {ORDER.map((s, i) => {
      const from = Math.round(s.t * FPS);
      const next = i + 1 < ORDER.length ? Math.round(ORDER[i + 1].t * FPS) : from + 400;
      return (
        <Sequence key={i} from={from} durationInFrames={next - from}>
          <SceneStart.Provider value={from}>
            <s.C dur={next - from} />
          </SceneStart.Provider>
        </Sequence>
      );
    })}
    <Subs />
  </AbsoluteFill>
);
