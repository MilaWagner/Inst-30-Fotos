import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "./Common";

export type Wd = { w: string; s: number; e: number };
const PREP = ["в", "на", "и", "не", "а", "к", "с", "по", "за", "что", "во", "об", "кто", "у", "из", "до"];
const clean = (s: string) => s.toLowerCase().replace(/[.,!?—…:;«»"]/g, "");
export type KW = Record<string, string>; // слово -> цвет

const build = (words: Wd[]) => {
  const chunks: Wd[][] = [];
  let cur: Wd[] = [];
  const flush = () => { if (cur.length) chunks.push(cur); cur = []; };
  for (const w of words) {
    cur.push(w);
    const end = /[.?!,…:]$/.test(w.w);
    if (end || cur.length >= 3) {
      if (!end && cur.length > 1 && PREP.includes(clean(cur[cur.length - 1].w))) { const last = cur.pop() as Wd; flush(); cur = [last]; } else flush();
    }
  }
  flush();
  return chunks.map((c, i) => ({ words: c, s: c[0].s, e: i + 1 < chunks.length ? chunks[i + 1][0].s : c[c.length - 1].e + 0.4 }));
};

export const makeSubs = (words: Wd[], kw: KW) => {
  const CH = build(words);
  const Subs: React.FC = () => {
    const f = useCurrentFrame();
    const { fps } = useVideoConfig();
    const t = f / fps;
    const ch = CH.find((c) => t >= c.s - 0.02 && t < c.e);
    if (!ch) return null;
    const local = Math.max(0, f - Math.round(ch.s * fps));
    const pop = spring({ frame: local, fps, config: { damping: 13, mass: 0.5 } });
    return (
      <div style={{ position: "absolute", left: 60, right: 60, top: 1262, height: 240, display: "flex", flexWrap: "wrap", justifyContent: "center", alignContent: "center", gap: "0 22px", transform: `scale(${0.9 + 0.1 * pop})`, opacity: Math.min(1, pop * 1.6) }}>
        {ch.words.map((w, i) => {
          const k = clean(w.w);
          const spoken = t >= w.s - 0.02;
          const kc = kw[k];
          const color = kc ? (spoken ? kc : kc + "66") : spoken ? "#fff" : "rgba(255,255,255,0.32)";
          return (
            <span key={i} style={{ fontFamily: FONT, fontSize: 80, lineHeight: 1.1, color, textTransform: "uppercase", fontWeight: 900, textShadow: "0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)" }}>
              {w.w.replace(/[.,—…:]+$/g, "")}
            </span>
          );
        })}
      </div>
    );
  };
  return Subs;
};
