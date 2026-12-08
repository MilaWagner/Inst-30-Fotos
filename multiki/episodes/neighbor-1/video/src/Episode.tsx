import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Subtitles } from "./Subtitles";
import timings from "./timings.json";
import * as S from "./Neighbor";
import { SceneStart } from "./Hero3";

const FPS = 30;
const ORDER: React.FC<{ dur: number }>[] = [S.S1, S.S2, S.S3, S.S4, S.S5, S.S6, S.S7, S.S8, S.S9, S.S10];
const ANCHORS = ["Сосед", "Не", "Первое", "Он", "Второе", "Назови", "Третье", "подопри", "Он", "Часть"];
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
  { f: "knock", t: 0.1, vol: 0.9 },
  { f: "metal", t: 0.67, vol: 0.8 },
  { f: "knock", t: 1.5, vol: 0.9 },
  { f: "metal", t: 1.75, vol: 0.8 },
  { f: "knock", t: 2.6, vol: 0.9 },
  { f: "metal", t: 3.7, vol: 0.8 },
  { f: "thud", t: T(1) + 0.3, vol: 0.6 },
  { f: "knock", t: T(2) + 0.2, vol: 0.8 },
  { f: "knock", t: T(2) + 1.1, vol: 0.8 },
  { f: "deny", t: T(2) + 0.1, vol: 0.5 },
  { f: "riser", t: T(3), vol: 0.5 },
  { f: "knock", t: T(3) + 0.3, vol: 0.9 },
  { f: "whoosh", t: T(3) + 1.3, vol: 0.4 },
  ...Array.from({ length: 3 }).map((_, i) => ({ f: "tick", t: T(4) + 0.5 + i * 0.37, vol: 0.5 })),
  { f: "click", t: T(4) + 1.5, vol: 0.6 },
  { f: "notify", t: T(5) + 0.4, vol: 0.5 },
  { f: "pop", t: T(5) + 0.9, vol: 0.5 },
  { f: "pop", t: T(5) + 1.9, vol: 0.5 },
  { f: "pop", t: T(5) + 2.8, vol: 0.5 },
  { f: "chime", t: T(6) + 0.2, vol: 0.4 },
  { f: "swipe", t: T(6) + 1.0, vol: 0.4 },
  { f: "ding", t: T(6) + 3.0, vol: 0.5 },
  { f: "thud", t: T(7) + 0.4, vol: 0.7 },
  { f: "thud", t: T(7) + 1.6, vol: 0.6 },
  { f: "knock", t: T(7) + 2.4, vol: 0.5 },
  { f: "chord", t: T(8) + 0.5, vol: 0.5 },
  { f: "chime", t: T(9), vol: 0.5 },
  { f: "ding", t: T(9) + 0.3, vol: 0.5 },
];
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
    if (d >= 0 && d < 4) o = Math.max(o, 0.35 * (1 - d / 4));
  }
  const pulse = 0.3 + Math.sin(f / 5) * 0.08;
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(20,0,20,${pulse}) 100%)` }} />
      <AbsoluteFill style={{ background: "#fff", opacity: o }} />
    </>
  );
};

const STEP_AT = [6.5, 11.5, 17.5];
const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const rule = STEP_AT.filter((x) => t >= x).length;
  const FONT = "'Inter Black', 'Inter', 'DejaVu Sans', sans-serif";
  return (
    <div style={{ position: "absolute", left: 70, top: 262, display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ fontFamily: FONT, fontSize: 34, color: "#fff", background: "rgba(10,10,20,0.7)", border: "3px solid #ff4d6d", borderRadius: 40, padding: "10px 26px", letterSpacing: 2 }}>
        СОСЕД С ТОПОРОМ
      </div>
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          style={{
            width: 42, height: 42, borderRadius: 21,
            background: n <= rule ? "#ffd166" : "rgba(255,255,255,0.18)",
            color: n <= rule ? "#1b1424" : "#fff",
            fontFamily: FONT, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >
          {n}
        </div>
      ))}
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
