import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Subtitles } from "./Subtitles";
import timings from "./timings.json";
import * as S from "./Tunnel";
import { SceneStart } from "./Hero3";

const FPS = 30;
const ORDER: React.FC<{ dur: number }>[] = [S.T1, S.T2, S.T3, S.T4, S.T5, S.T6, S.T7, S.T8, S.T9, S.T10, S.T11, S.T12, S.T13];
const ANCHORS = ["Никогда", "Мы", "Наверху", "Сапоги", "С", "Я", "Дышать", "Они", "Раз", "Ушли", "Мы", "Только", "Во"];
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
const T = (i: number) => TIMES[i];

const EVENTS: { f: string; t: number; vol: number }[] = [
  { f: "braamdark", t: 0, vol: 0.7 },
  { f: "thud", t: 3.2, vol: 0.5 },
  { f: "riser", t: T(2) - 0.2, vol: 0.4 },
  ...[8.3, 8.75, 9.2, 9.65].map((t) => ({ f: "thud", t, vol: 0.6 })),
  { f: "knock", t: T(4) + 0.2, vol: 0.4 },
  { f: "click", t: 12.85, vol: 0.8 },
  { f: "braamdark", t: 13.0, vol: 0.5 },
  { f: "riser", t: T(6), vol: 0.35 },
  { f: "knock", t: 18.3, vol: 0.9 },
  { f: "knock", t: 19.14, vol: 0.9 },
  { f: "knock", t: 20.1, vol: 0.9 },
  { f: "knock", t: 21.14, vol: 1 },
  { f: "whoosh", t: 22.3, vol: 0.5 },
  ...Array.from({ length: 6 }).map((_, i) => ({ f: "tick", t: T(10) + 0.2 + i * 0.28, vol: 0.5 })),
  ...Array.from({ length: 10 }).map((_, i) => ({ f: "thud", t: T(11) + 0.3 + i * 0.42, vol: 0.25 })),
  { f: "chime", t: T(12) + 0.2, vol: 0.5 },
  { f: "ding", t: 32.5, vol: 0.6 },
];
const CUTS = TIMES.slice(1).map((t, i) => ({ f: i % 2 ? "swipe" : "whoosh", t: t - 0.05, vol: 0.25 }));

const SfxTrack: React.FC = () => (
  <>
    <Audio src={staticFile("sfx/ambient.wav")} volume={0.05} loop />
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
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 40%, rgba(0,0,10,0.55) 100%)" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: o }} />
    </>
  );
};

const Hud: React.FC = () => (
  <div style={{ position: "absolute", left: 70, top: 262 }}>
    <div style={{ fontFamily: "'Inter Black', 'Inter', 'DejaVu Sans', sans-serif", fontSize: 34, color: "#fff", background: "rgba(10,10,20,0.7)", border: "3px solid #ff4d6d", borderRadius: 40, padding: "10px 26px", letterSpacing: 2 }}>
      ТУННЕЛЬ
    </div>
  </div>
);

export const Episode: React.FC = () => (
  <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <Audio src={staticFile("voice.mp3")} />
    <SfxTrack />
    {SCENES.map((s, i) => {
      const from = Math.round(s.t * FPS);
      const last = i + 1 >= SCENES.length;
      const next = last ? from + 200 : Math.round(SCENES[i + 1].t * FPS);
      const dur = next - from;
      return (
        <Sequence key={i} from={from} durationInFrames={dur}>
          <SceneStart.Provider value={from}>
            <s.C dur={dur} />
          </SceneStart.Provider>
        </Sequence>
      );
    })}
    <CutFlash />
    <Hud />
    <Subtitles />
  </AbsoluteFill>
);
