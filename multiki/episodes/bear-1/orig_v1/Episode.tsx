import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Subtitles } from "./Subtitles";
import * as S from "./BearScenes";
import { SceneStart } from "./Hero3";

const FPS = 30;
const ORDER: React.FC<{ dur: number }>[] = [S.B1, S.B2, S.B3, S.B4, S.B5, S.B6, S.B7, S.B8];
const TIMES = [0, S.tw("Он") - 0.05, S.tw("Не", 2) - 0.08, S.tw("Первое") - 0.08, S.tw("Второе") - 0.08, S.tw("Третье") - 0.08, S.tw("Четвёртое") - 0.08, S.tw("Часть") - 0.08];
const SCENES = ORDER.map((C, i) => ({ t: TIMES[i], C }));
const T = (i: number) => TIMES[i];

const EVENTS: { f: string; t: number; vol: number }[] = [
  { f: "braamdark", t: 0, vol: 0.7 },
  { f: "thud", t: 0.35, vol: 0.5 },
  { f: "thud", t: 0.85, vol: 0.5 },
  { f: "thud", t: 1.3, vol: 0.5 },
  { f: "boom", t: S.tw("голодный"), vol: 0.35 },
  { f: "riser", t: T(2), vol: 0.5 },
  { f: "impact", t: S.tw("беги"), vol: 0.7 },
  { f: "pop", t: T(3) + 0.1, vol: 0.6 },
  { f: "pop", t: T(4) + 0.1, vol: 0.6 },
  { f: "deny", t: S.tw("кидай"), vol: 0.5 },
  { f: "pop", t: T(5) + 0.1, vol: 0.6 },
  { f: "pop", t: T(6) + 0.1, vol: 0.6 },
  { f: "knock", t: S.tw("Зашёл") - 0.2, vol: 0.5 },
  { f: "click", t: S.tw("закрыл") + 0.15, vol: 0.7 },
  { f: "chime", t: T(7) + 0.1, vol: 0.5 },
  { f: "ding", t: T(7) + 1.4, vol: 0.4 },
];
const CUTS = TIMES.slice(1).map((t, i) => ({ f: i % 2 ? "swipe" : "whoosh", t: t - 0.05, vol: 0.3 }));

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
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(10,8,40,0.4) 100%)" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: o }} />
    </>
  );
};

const Hud: React.FC = () => (
  <div style={{ position: "absolute", left: 70, top: 262 }}>
    <div style={{ fontFamily: "'Inter Black','Inter','DejaVu Sans',sans-serif", fontSize: 34, color: "#fff", background: "rgba(10,10,20,0.7)", border: "3px solid #ffd166", borderRadius: 40, padding: "10px 26px", letterSpacing: 2 }}>
      ЗИМА · ДЕРЕВНЯ
    </div>
  </div>
);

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
