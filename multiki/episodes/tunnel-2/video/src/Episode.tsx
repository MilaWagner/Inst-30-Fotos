import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Subtitles } from "./Subtitles";
import timings from "./timings.json";
import { SceneStart } from "./Hero3";
import { ORDER, ANCHORS, makeEvents, HUD_LABEL, HUD_COLOR, VIG } from "./Scenes";

const FPS = 30;
const norm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
const anchorTimes = (): number[] => {
  const ws = timings.words as { w: string; s: number; e: number }[];
  let from = 0;
  return ANCHORS.map((a, i) => {
    const k = ws.findIndex((w, j) => j >= from && norm(w.w) === norm(a));
    if (k < 0) throw new Error("anchor not found: " + a);
    from = k + 1;
    return i === 0 ? 0 : Math.max(0, ws[k].s - 0.08);
  });
};
const TIMES = anchorTimes();
const SCENES = ORDER.map((C, i) => ({ t: TIMES[i], C }));
const EVENTS = makeEvents((i: number) => TIMES[i]);
const CUTS = TIMES.slice(1).map((t, i) => ({ f: i % 2 ? "swipe" : "whoosh", t: t - 0.05, vol: 0.3 }));

const SfxTrack: React.FC = () => (
  <>
    <Audio src={staticFile("sfx/ambient.wav")} volume={0.04} loop />
    {[...EVENTS, ...CUTS].map((e, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(e.t * FPS))} layout="none">
        <Audio src={staticFile(`sfx/${e.f}.wav`)} volume={e.vol * 0.3} />
      </Sequence>
    ))}
  </>
);

const CutFlash: React.FC = () => {
  const f = useCurrentFrame();
  let o = 0;
  for (const t of TIMES.slice(1)) {
    const d = f - Math.round(t * FPS);
    if (d >= 0 && d < 4) o = Math.max(o, 0.3 * (1 - d / 4));
  }
  const pulse = 0.35 + Math.sin(f / 5) * 0.08;
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, ${VIG(pulse)} 100%)` }} />
      <AbsoluteFill style={{ background: "#fff", opacity: o }} />
    </>
  );
};

const Hud: React.FC = () => {
  const fr = useCurrentFrame();
  if (fr >= Math.round(TIMES[5] * FPS)) return null;
  return (
  <div style={{ position: "absolute", left: 70, top: 262 }}>
    <div
      style={{
        fontFamily: "'Inter Black', 'Inter', 'DejaVu Sans', sans-serif",
        fontSize: 34,
        color: "#fff",
        background: "rgba(10,10,20,0.7)",
        border: `3px solid ${HUD_COLOR}`,
        borderRadius: 40,
        padding: "10px 26px",
        letterSpacing: 2,
      }}
    >
      {HUD_LABEL}
    </div>
  </div>
  );
};

export const Episode: React.FC = () => (
  <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <Audio src={staticFile("voice.mp3")} />
    <SfxTrack />
    {SCENES.map((s, i) => {
      const from = Math.round(s.t * FPS);
      const next = i + 1 < SCENES.length ? Math.round(SCENES[i + 1].t * FPS) : from + 150;
      const dur = next - from;
      return (
        <Sequence key={i} from={from} durationInFrames={i + 1 < SCENES.length ? dur : 400}>
          <SceneStart.Provider value={from}>
            <s.C dur={i + 1 < SCENES.length ? dur : 100} />
          </SceneStart.Provider>
        </Sequence>
      );
    })}
    <CutFlash />
    <Hud />
    <Subtitles />
  </AbsoluteFill>
);
