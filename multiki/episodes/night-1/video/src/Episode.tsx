import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Subtitles } from "./Subtitles";
import timings from "./timings.json";
import * as S from "./Night";
import { SceneStart } from "./Hero3";

const FPS = 30;
// начало каждой сцены — по якорным словам озвучки (timings.json), пересчитывается при смене голоса
const ORDER: React.FC<{ dur: number }>[] = [
  S.N1, S.N2, S.N3, S.N4, S.N5, S.N6, S.N7, S.N8, S.N9, S.N10, S.N11, S.N12,
];
const ANCHORS = ["Иду", "Остановился", "Не", "Свернул", "Достал", "Сказал", "Зашёл", "Продавец", "Тот", "Может", "Но", "Дома"];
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

// ---------- звуки: тип, сцена-якорь (или секунда), смещение, громкость ----------

const T = (i: number) => TIMES[i];
const EVENTS: { f: string; t: number; vol: number }[] = [
  { f: "braamdark", t: 0, vol: 0.6 },
  ...Array.from({ length: 8 }).map((_, i) => ({ f: "tick", t: 0.3 + i * 0.33, vol: 0.5 })),
  { f: "braamdark", t: T(1), vol: 0.7 },
  { f: "thud", t: T(1) + 0.9, vol: 0.6 },
  { f: "deny", t: T(2) + 0.3, vol: 0.5 },
  { f: "deny", t: T(2) + 1.1, vol: 0.5 },
  { f: "sweep", t: T(3), vol: 0.5 },
  { f: "ding", t: T(3) + 1.0, vol: 0.4 },
  { f: "notify", t: T(4) + 0.4, vol: 0.6 },
  { f: "pop", t: T(4) + 1.6, vol: 0.6 },
  { f: "pop", t: T(5) + 0.3, vol: 0.6 },
  { f: "type", t: T(5) + 1.1, vol: 0.5 },
  { f: "notify", t: T(5) + 1.9, vol: 0.4 },
  { f: "whoosh", t: T(6) + 0.1, vol: 0.5 },
  { f: "chime", t: T(6) + 0.4, vol: 0.4 },
  { f: "ding", t: T(7) + 0.9, vol: 0.5 },
  ...Array.from({ length: 6 }).map((_, i) => ({ f: "tick", t: T(8) + 0.3 + i * 0.5, vol: 0.4 })),
  { f: "braam", t: T(8) + 0.2, vol: 0.4 },
  { f: "click", t: T(9) + 2.0, vol: 0.6 },
  { f: "chime", t: T(9) + 2.4, vol: 0.4 },
  { f: "whoosh", t: T(10) + 0.2, vol: 0.6 },
  { f: "click", t: T(11) + 0.5, vol: 0.6 },
  { f: "ding", t: T(11) + 1.0, vol: 0.6 },
  { f: "chime", t: T(11) + 1.4, vol: 0.5 },
];
// свуш на каждой склейке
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

// белая вспышка + виньетка на каждой склейке
const CutFlash: React.FC = () => {
  const f = useCurrentFrame();
  let o = 0;
  for (const t of TIMES.slice(1)) {
    const d = f - Math.round(t * FPS);
    if (d >= 0 && d < 4) o = Math.max(o, 0.35 * (1 - d / 4));
  }
  const pulse = 0.35 + Math.sin(f / 5) * 0.08;
  return (
    <>
      <AbsoluteFill
        style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,6,40,${pulse}) 100%)` }}
      />
      <AbsoluteFill style={{ background: "#fff", opacity: o }} />
    </>
  );
};

const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const rule = 0;
  return (
    <div style={{ position: "absolute", left: 70, top: 262, display: "flex", alignItems: "center", gap: 18 }}>
      <div
        style={{
          fontFamily: "'Inter Black', 'Inter', 'DejaVu Sans', sans-serif",
          fontSize: 34,
          color: "#fff",
          background: "rgba(10,10,20,0.7)",
          border: "3px solid #5ee7ff",
          borderRadius: 40,
          padding: "10px 26px",
          letterSpacing: 2,
        }}
      >
        НОЧЬ
      </div>
      {[].map((n: number) => (
        <div
          key={n}
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            background: n <= rule ? "#5ee7ff" : "rgba(255,255,255,0.18)",
            color: n <= rule ? "#1b1424" : "#fff",
            fontFamily: "'Inter Black', 'Inter', 'DejaVu Sans', sans-serif",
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

export const Episode: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Audio src={staticFile("voice.mp3")} />
      <SfxTrack />
      {SCENES.map((s, i) => {
        const from = Math.round(s.t * FPS);
        const next = i + 1 < SCENES.length ? Math.round(SCENES[i + 1].t * FPS) : from + 150;
        const dur = next - from + (i + 1 < SCENES.length ? 0 : 0);
        return (
          <Sequence key={i} from={from} durationInFrames={i + 1 < SCENES.length ? dur : 400}>
            <SceneStart.Provider value={from}><s.C dur={dur} /></SceneStart.Provider>
          </Sequence>
        );
      })}
      <CutFlash />
      <Hud />
      <Subtitles />
    </AbsoluteFill>
  );
};
