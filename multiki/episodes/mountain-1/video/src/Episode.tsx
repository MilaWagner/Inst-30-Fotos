import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Subtitles } from "./Subtitles";
import timings from "./timings.json";
import * as S from "./Mountain";
import { SceneStart } from "./Hero3";

const FPS = 30;
const ORDER: React.FC<{ dur: number }>[] = [S.M1, S.M2, S.M3, S.M4, S.M5, S.M6, S.M7, S.M8, S.M9, S.M10, S.M11, S.M12, S.M13, S.M14];
// начало каждой сцены — по якорным словам озвучки
const ANCHORS = ["Никогда", "Если", "Все", "Нет", "Ручей", "Вода", "Правило", "Оттуда", "Правило", "свистком", "Правило", "А", "Об", "Перешли"];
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
  { f: "braamdark", t: 0, vol: 0.6 },
  { f: "thud", t: 1.1, vol: 0.5 },
  { f: "impact", t: 1.65, vol: 0.5 },
  { f: "warn", t: T(1) + 0.2, vol: 0.4 },
  { f: "chime", t: T(2) + 0.4, vol: 0.4 },
  { f: "impact", t: T(3), vol: 0.9 },
  { f: "boom", t: T(3), vol: 0.6 },
  { f: "riser", t: T(4) - 0.1, vol: 0.5 },
  { f: "buzz", t: T(4) + 1.2, vol: 0.35 },
  { f: "sweep", t: T(5), vol: 0.6 },
  { f: "braam", t: T(5) + 2.4, vol: 0.5 },
  { f: "ding", t: T(6) + 0.1, vol: 0.5 },
  { f: "ding", t: T(8) + 0.1, vol: 0.5 },
  { f: "click", t: 19.95, vol: 0.5 },
  { f: "click", t: 20.3, vol: 0.5 },
  { f: "click", t: 20.65, vol: 0.5 },
  ...[22.9, 23.2, 23.5, 24.5, 24.82, 25.14].map((t) => ({ f: "pop", t, vol: 0.7 })),
  { f: "ding", t: T(10) + 0.1, vol: 0.5 },
  { f: "error", t: T(11) + 0.8, vol: 0.5 },
  { f: "braamdark", t: T(12), vol: 0.5 },
  { f: "notify", t: 34.7, vol: 0.6 },
  { f: "chime", t: 34.9, vol: 0.5 },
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
  const pulse = 0.32 + Math.sin(f / 5) * 0.06;
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 48%, rgba(5,8,30,${pulse}) 100%)` }} />
      <AbsoluteFill style={{ background: "#fff", opacity: o }} />
    </>
  );
};

const Hud: React.FC = () => (
  <div style={{ position: "absolute", left: 70, top: 262, display: "flex", alignItems: "center", gap: 18 }}>
    <div
      style={{
        fontFamily: "'Inter Black', 'Inter', 'DejaVu Sans', sans-serif",
        fontSize: 34,
        color: "#fff",
        background: "rgba(10,10,20,0.7)",
        border: "3px solid #ffd166",
        borderRadius: 40,
        padding: "10px 26px",
        letterSpacing: 2,
      }}
    >
      ГОРЫ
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
