import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Subtitles } from "./Subtitles";
import timings from "./timings.json";
import * as S from "./Heat";

const FPS = 30;
// начало каждой сцены — по якорным словам озвучки (timings.json), пересчитывается при смене голоса
const ORDER: React.FC<{ dur: number }>[] = [
  S.H1, S.H2, S.H3, S.H4, S.H5, S.H6, S.H7, S.H8, S.H9, S.H10,
  S.H11, S.H12, S.H13, S.H14, S.H15, S.H16, S.H17, S.H18, S.H19,
];
const ANCHORS = ["Блядь", "Отопление", "улице", "Что", "Правило", "Замерь", "сфоткай", "звони", "Правило", "Не",
  "самодельными", "Это", "Правило", "Дрожь", "Когда", "Звони", "А", "Об", "Отправь"];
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
  { f: "thud", t: T(1), vol: 0.6 },
  { f: "riser", t: T(2) - 0.4, vol: 0.4 },
  { f: "boom", t: T(3), vol: 0.8 },
  { f: "chord", t: T(4), vol: 0.5 },
  { f: "impact", t: T(4), vol: 0.8 },
  { f: "type", t: T(4) + 0.25, vol: 0.5 },
  { f: "tick", t: T(5), vol: 0.5 },
  { f: "tick", t: T(5) + 0.4, vol: 0.5 },
  { f: "tick", t: T(5) + 0.8, vol: 0.5 },
  { f: "notify", t: T(6) + 0.45, vol: 0.5 },
  { f: "press", t: T(7) + 0.5, vol: 0.7 },
  { f: "ding", t: T(7) + 1.0, vol: 0.4 },
  { f: "chord", t: T(8), vol: 0.5 },
  { f: "impact", t: T(8), vol: 0.8 },
  { f: "type", t: T(8) + 0.25, vol: 0.5 },
  { f: "deny", t: T(9) + 0.2, vol: 0.5 },
  { f: "buzz", t: T(9), vol: 0.4 },
  { f: "deny", t: T(10) + 0.2, vol: 0.5 },
  { f: "warn", t: T(11), vol: 0.6 },
  { f: "braamdark", t: T(11), vol: 0.6 },
  { f: "chord", t: T(12), vol: 0.5 },
  { f: "impact", t: T(12), vol: 0.8 },
  { f: "type", t: T(12) + 0.25, vol: 0.5 },
  { f: "glitcherr", t: T(13), vol: 0.3 },
  { f: "braamdark", t: T(14), vol: 0.7 },
  { f: "type", t: T(15), vol: 0.6 },
  { f: "press", t: T(15) + 0.5, vol: 0.6 },
  { f: "riser", t: T(16) - 0.4, vol: 0.4 },
  { f: "riser", t: T(17) - 1.0, vol: 0.5 },
  { f: "boom", t: T(17), vol: 0.9 },
  { f: "ding", t: T(18), vol: 0.6 },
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
  const rule = t >= TIMES[12] ? 3 : t >= TIMES[8] ? 2 : t >= TIMES[4] ? 1 : 0;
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
        ВЫЖИВАНИЕ · ОТОПЛЕНИЕ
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
