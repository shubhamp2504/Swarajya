"use client";

import { useEffect, useState } from "react";
import type { Lang } from "../data/types";
import { forts } from "../data/forts";
import { BhagwaFlag } from "./BhagwaFlag";
import { Rajmudra } from "./Rajmudra";
import {
  awakeningOrder,
  igniteStart,
  igniteStep,
  introLength,
} from "../lib/awakening";

const digits = (n: number) =>
  String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[Number(d)]);

export function Awakening({
  lang,
  onDone,
}: {
  lang: Lang;
  onDone: () => void;
}) {
  const mr = lang === "mr";
  const [lit, setLit] = useState(-1);
  useEffect(() => {
    const begun = performance.now();
    const clock = window.setInterval(() => {
      const n = Math.floor(
        (performance.now() - begun - igniteStart) / igniteStep,
      );
      setLit(Math.min(n, awakeningOrder.length - 1));
    }, 80);
    const end = window.setTimeout(onDone, introLength);
    const key = (e: KeyboardEvent) => {
      if (!e.metaKey && !e.ctrlKey && !e.altKey) onDone();
    };
    window.addEventListener("keydown", key);
    return () => {
      clearInterval(clock);
      clearTimeout(end);
      window.removeEventListener("keydown", key);
    };
  }, [onDone]);
  const fort =
    lit >= 0 ? forts.find((f) => f.slug === awakeningOrder[lit]) : null;
  return (
    <div className="awakening-stage">
      <div className="aw-crest" aria-hidden="true">
        <BhagwaFlag unfurlDelay={1100} className="aw-flag" />
        <div className="aw-seal">
          <Rajmudra className="aw-ring" />
          <svg className="aw-word" viewBox="0 0 640 240">
            <defs>
              <linearGradient id="aw-brass" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff1c4" />
                <stop offset=".45" stopColor="#f0c66a" />
                <stop offset="1" stopColor="#b9812c" />
              </linearGradient>
            </defs>
            <text x="320" y="168" textAnchor="middle">
              स्वराज्य
            </text>
          </svg>
          <p className="aw-en">SWARAJYA</p>
        </div>
      </div>
      <p className="aw-line">
        {mr
          ? "छत्रपती शिवाजी महाराजांचे स्वराज्य"
          : "The Swarajya of Chhatrapati Shivaji Maharaj"}
      </p>
      <p className="aw-ledger" aria-live="off">
        {fort && (
          <>
            <b>{fort.year ? (mr ? digits(fort.year) : fort.year) : "—"}</b>
            <span key={fort.slug}>{fort.name[lang]}</span>
          </>
        )}
      </p>
      <span className="aw-progress" aria-hidden="true" />
      <button className="aw-skip" onClick={onDone}>
        {mr ? "पुढे चला" : "Skip intro"}
        <kbd>Esc</kbd>
      </button>
    </div>
  );
}
