import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Subtitles } from "./Subtitles";
import timings from "./timings.json";
import * as S from "./Swamp";
import { SceneStart } from "./Hero3";

const FPS = 30;
const ORDER: React.FC<{ dur: number }>[] = [S.S1, S.S2, S.S3, S.S4, S.S5, S.S6, S.S7, S.S8, S.S9];
const ANCHORS = ["Никогда", "Каждый", "Первое", "Второе", "Третье", "Паника", "Выбрался", "Часть", "Перешли"];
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

// слот под баннер RubUP: между «…раскинь руки.» и «Третье:» — см. banner_slot.json (≈ T(4)); баннер вставляется склейкой после рендера

const EVENTS: { f: string; t: number; vol: number }[] = [
  { f: "braamdark", t: 0, vol: 0.6 },
  { f: "thud", t: 1.7, vol: 0.6 },
  { f: "thud", t: 2.1, vol: 0.6 },
  { f: "thud", t: 2.5, vol: 0.6 },
  { f: "deny", t: 1.7, vol: 0.4 },
  { f: "thud", t: T(1) + 0.4, vol: 0.6 },
  { f: "thud", t: T(1) + 1.13, vol: 0.6 },
  { f: "thud", t: T(1) + 1.8, vol: 0.6 },
  { f: "chime", t: T(2) + 0.1, vol: 0.5 },
  { f: "sweep", t: 8.8, vol: 0.5 },
  { f: "whoosh", t: T(3) + 0.1, vol: 0.5 },
  { f: "pop", t: 11.3, vol: 0.5 },
  ...Array.from({ length: 8 }).map((_, i) => ({ f: "tick", t: T(4) + 1.2 + i * 0.55, vol: 0.45 })),
  { f: "click", t: 17.3, vol: 0.5 },
  { f: "warn", t: T(5), vol: 0.5 },
  { f: "impact", t: T(5) + 0.1, vol: 0.5 },
  ...[0.5, 0.9, 1.3, 1.7].map((d) => ({ f: "thud", t: T(5) + d, vol: 0.5 })),
  { f: "sweep", t: T(6) + 0.1, vol: 0.45 },
  { f: "swipe", t: T(6) + 1.0, vol: 0.4 },
  { f: "swipe", t: T(6) + 1.9, vol: 0.4 },
  { f: "swipe", t: T(6) + 2.8, vol: 0.4 },
  { f: "riser", t: T(7) - 0.1, vol: 0.55 },
  { f: "boom", t: T(7) + 0.3, vol: 0.55 },
  { f: "braam", t: T(7) + 0.4, vol: 0.4 },
  { f: "chime", t: T(8) + 0.2, vol: 0.5 },
  { f: "pop", t: T(8) + 0.4, vol: 0.6 },
  { f: "ding", t: T(8) + 1.0, vol: 0.5 },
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
  const pulse = 0.4 + Math.sin(f / 6) * 0.07;
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 42%, rgba(4,12,6,${pulse}) 100%)` }} />
      <AbsoluteFill style={{ background: "#fff", opacity: o }} />
    </>
  );
};

const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const rule = [T(2), T(3), T(4)].filter((x) => t >= x).length;
  const font = "'Inter Black', 'Inter', 'DejaVu Sans', sans-serif";
  return (
    <div style={{ position: "absolute", left: 70, top: 262, display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ fontFamily: font, fontSize: 34, color: "#fff", background: "rgba(10,14,10,0.72)", border: "3px solid #b6e36a", borderRadius: 40, padding: "10px 26px", letterSpacing: 2 }}>
        БОЛОТО
      </div>
      {rule > 0 &&
        [1, 2, 3].map((n) => (
          <div
            key={n}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              background: n <= rule ? "#b6e36a" : "rgba(255,255,255,0.18)",
              color: n <= rule ? "#1b1424" : "#fff",
              fontFamily: font,
              fontSize: 26,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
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
