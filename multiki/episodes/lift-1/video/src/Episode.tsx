import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Subtitles } from "./Subtitles";
import timings from "./timings.json";
import * as S from "./Scenes";

const FPS = 30;
// начало каждой сцены — по якорным словам озвучки (timings.json), пересчитывается при смене голоса
const ORDER: React.FC<{ dur: number }>[] = [
  S.S1, S.S2, S.S3, S.S4, S.S5, S.S6, S.S7, S.S8, S.S9, S.S10,
  S.S11, S.S12, S.S13, S.S14, S.S15, S.S16, S.S17, S.S18, S.S19, S.S20,
];
const ANCHORS = ["Лифт", "Свет", "Что", "Правило", "Не", "Кабина", "Правило", "Не", "Шахта", "воздуха",
  "Правило", "Нажми", "и", "Диспетчер", "Тишина", "Звони", "А", "связи", "Об", "Отправь"];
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
  { f: "braam", t: 0, vol: 0.8 },
  { f: "impact", t: 0.02, vol: 0.9 },
  { f: "metal", t: 0.02, vol: 0.6 },
  { f: "buzz", t: T(1), vol: 0.55 },
  { f: "glitcherr", t: T(1) + 0.15, vol: 0.4 },
  { f: "boom", t: T(2), vol: 0.8 },
  { f: "chord", t: T(3), vol: 0.5 },
  { f: "impact", t: T(3), vol: 0.8 },
  { f: "type", t: T(3) + 0.25, vol: 0.5 },
  { f: "deny", t: T(4), vol: 0.5 },
  { f: "metal", t: T(5), vol: 0.7 },
  { f: "sweep", t: T(5) - 0.1, vol: 0.5 },
  { f: "chord", t: T(6), vol: 0.5 },
  { f: "impact", t: T(6), vol: 0.8 },
  { f: "type", t: T(6) + 0.25, vol: 0.5 },
  { f: "error", t: T(7) - 0.05, vol: 0.4 },
  { f: "whoosh", t: T(8), vol: 0.5 },
  { f: "ding", t: T(9), vol: 0.5 },
  { f: "chord", t: T(10), vol: 0.5 },
  { f: "impact", t: T(10), vol: 0.8 },
  { f: "type", t: T(10) + 0.25, vol: 0.5 },
  { f: "press", t: T(11) + 0.5, vol: 0.8 },
  { f: "press", t: T(12), vol: 0.8 },
  { f: "notify", t: T(13), vol: 0.5 },
  { f: "tick", t: T(14), vol: 0.5 },
  { f: "tick", t: T(14) + 0.6, vol: 0.5 },
  { f: "type", t: T(15), vol: 0.6 },
  { f: "braamdark", t: T(16), vol: 0.7 },
  { f: "buzz", t: T(16) + 0.1, vol: 0.4 },
  { f: "error", t: T(17), vol: 0.6 },
  { f: "riser", t: T(18) - 1.0, vol: 0.5 },
  { f: "boom", t: T(18), vol: 0.9 },
  { f: "ding", t: T(19), vol: 0.6 },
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
        style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(40,0,10,${pulse}) 100%)` }}
      />
      <AbsoluteFill style={{ background: "#fff", opacity: o }} />
    </>
  );
};

const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const rule = t >= TIMES[10] ? 3 : t >= TIMES[6] ? 2 : t >= TIMES[3] ? 1 : 0;
  return (
    <div style={{ position: "absolute", left: 70, top: 262, display: "flex", alignItems: "center", gap: 18 }}>
      <div
        style={{
          fontFamily: "'Inter Black', 'Inter', 'DejaVu Sans', sans-serif",
          fontSize: 34,
          color: "#fff",
          background: "rgba(10,10,20,0.7)",
          border: "3px solid #ffc933",
          borderRadius: 40,
          padding: "10px 26px",
          letterSpacing: 2,
        }}
      >
        ПРАВИЛА ВЫЖИВАНИЯ · ЧАСТЬ 1
      </div>
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            background: n <= rule ? "#ffc933" : "rgba(255,255,255,0.18)",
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
            <s.C dur={dur} />
          </Sequence>
        );
      })}
      <CutFlash />
      <Hud />
      <Subtitles />
    </AbsoluteFill>
  );
};
