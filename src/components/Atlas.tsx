"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowDownToLine,
  ArrowRight,
  AudioLines,
  BookOpen,
  Bookmark,
  Castle,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Flag,
  Layers3,
  MapPin,
  Mountain,
  Pause,
  Play,
  RotateCcw,
  Search,
  Share2,
  Stamp,
  Waves,
  X,
} from "lucide-react";
import { forts } from "../data/forts";
import type { Fort, Lang } from "../data/types";
import { chronicle } from "../data/chronicle";
import { exportPassport } from "../lib/passport";
import Relief from "./Relief";
import { Engraving } from "./Engraving";
import { GoogleView, googleLinks } from "./GoogleView";
import { Awakening } from "./Awakening";
import { BhagwaFlag } from "./BhagwaFlag";
import { ArchPreview } from "./ArchPreview";
import { nearbyForts } from "../data/landmarks";
const Diorama = dynamic(() => import("./Diorama"), { ssr: false });
const typeName = {
  hill: ["Hill", "गिरिदुर्ग"],
  sea: ["Sea", "जलदुर्ग"],
  land: ["Land", "भुईकोट"],
};
const identifiers = forts.map((f) => f.slug);
const bySlug = (slug?: string) => forts.find((f) => f.slug === slug) ?? null;
const pad = (n: number) => String(n).padStart(2, "0");
type Filter = "all" | Fort["type"] | "visited";
type Tab = "story" | "architecture" | "gallery" | "visit";
const routeSlugs = ["pratapgad", "panhala", "vishalgad", "sinhagad"];
const routeText: Record<string, [string, string][]> = {
  panhala: [
    ["Panhala · The siege of 1660", "पन्हाळा · १६६० चा वेढा"],
    ["Vishalgad · Refuge after the journey", "विशाळगड · प्रवासानंतरचा आसरा"],
  ],
  sinhagad: [
    ["Kondhana · The hill above Pune", "कोंढाणा · पुण्याजवळील डोंगरी किल्ला"],
    ["1670 · A fort regained", "१६७० · किल्ला पुन्हा स्वराज्यात"],
    [
      "Tradition · The exact ascent is debated",
      "लोकपरंपरा · चढाईच्या नेमक्या मार्गाबाबत मतभेद आहेत",
    ],
  ],
  pratapgad: [
    ["Javli · The wooded Sahyadris", "जावळी · सह्याद्रीचा वनप्रदेश"],
    ["1659 · A meeting at Pratapgad", "१६५९ · प्रतापगडावरील भेट"],
    [
      "Memory · A turning point for Swarajya",
      "स्मृती · स्वराज्याच्या वाटचालीतील वळण",
    ],
  ],
};
function Photo({ fort }: { fort: Fort }) {
  const [failed, fail] = useState(false);
  if (!fort.media || failed) return <Engraving sea={fort.type === "sea"} />;
  return (
    <>
      {/* Remote licensed photographs can come from multiple repositories. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={fort.media.url}
        alt={fort.name.en}
        loading="lazy"
        onError={() => fail(true)}
      />
      <a
        className="credit"
        href={fort.media.source}
        target="_blank"
        rel="noreferrer"
      >
        {fort.media.credit} · {fort.media.license}
      </a>
    </>
  );
}
export default function Atlas({ initialSlug }: { initialSlug?: string }) {
  const [satellite, setSatellite] = useState(false);
  const [lang, L] = useState<Lang>("en"),
    [visited, V] = useState<string[]>([]),
    [welcome, W] = useState(!initialSlug),
    [filter, H] = useState<Filter>("all"),
    [query, Q] = useState(""),
    [index, I] = useState(false),
    [selected, A] = useState<Fort | null>(bySlug(initialSlug)),
    [tab, B] = useState<Tab>("story"),
    [passport, P] = useState(false),
    [diorama, D] = useState(false),
    [dioramaPoi, setDioramaPoi] = useState<string | undefined>(undefined),
    [home, U] = useState(0),
    [notice, N] = useState(""),
    [deep, Z] = useState(false);
  const [year, Y] = useState(1630),
    [tour, J] = useState(false),
    [playing, K] = useState(false),
    [route, M] = useState(""),
    [beat, E] = useState(0),
    [exporting, G] = useState(false);
  const search = useRef<HTMLInputElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [card, setCard] = useState<{ key: string; file: File } | null>(null);
  const [intro, setIntro] = useState(false),
    [arrived, setArrived] = useState(false);
  const endIntro = useCallback(() => {
    setIntro(false);
    setArrived(true);
    delete document.documentElement.dataset.intro;
    try {
      localStorage.setItem("swarajya.awakened", "1");
    } catch {}
  }, []);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (document.documentElement.dataset.intro === "play") setIntro(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  const cardKey = `${lang}:${visited.join(",")}`;
  const [sheetHeight, setSheetHeight] = useState(59);
  const sheetDrag = useRef<{
    y: number;
    height: number;
    parentHeight: number;
  } | null>(null);
  const mr = lang === "mr",
    t = (en: string, mt: string) => (mr ? mt : en),
    kind = (f: Fort) => typeName[f.type][mr ? 1 : 0],
    stop = [...chronicle].reverse().find((s) => s[0] <= year) ?? chronicle[0],
    stage = bySlug(stop[1]);
  const routeKey = route === "vishalgad" ? "panhala" : route;
  const routeFocus =
    routeKey === "panhala" && beat > 0 ? bySlug("vishalgad") : bySlug(routeKey);
  useEffect(() => {
    const restore = () => {
      try {
        const l = localStorage.getItem("swarajya.lang");
        L(l === "mr" ? "mr" : "en");
        const v: unknown = JSON.parse(
          localStorage.getItem("swarajya.visited") ?? "[]",
        );
        if (Array.isArray(v)) V(identifiers.filter((id) => v.includes(id)));
      } catch {
        N("Saved preferences could not be read.");
      }
    };
    const id = requestAnimationFrame(restore);
    window.addEventListener("storage", restore);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("storage", restore);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    document.title = selected
      ? `${selected.name[lang]} · Swarajya 3D`
      : lang === "mr"
        ? "स्वराज्य 3D — दुर्गांचा नकाशा"
        : "Swarajya 3D — The Fort Atlas";
  }, [selected, lang]);
  useEffect(() => {
    const back = () => {
      A(bySlug(location.pathname.split("/")[2]));
      W(location.pathname === "/");
      I(false);
      B("story");
      J(false);
      K(false);
      M("");
      D(false);
      P(false);
      Z(false);
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => N(""), 3600);
    return () => clearTimeout(id);
  }, [notice]);
  useEffect(() => {
    if (passport) {
      dialog.current?.showModal();
    } else dialog.current?.close();
  }, [passport]);
  useEffect(() => {
    if (!playing) return;
    const ix = chronicle.indexOf(stop);
    const id = setTimeout(() => {
      if (ix === chronicle.length - 1) {
        K(false);
        return;
      }
      Y(chronicle[ix + 1][0]);
    }, 7000);
    return () => clearTimeout(id);
  }, [playing, stop]);
  useEffect(() => {
    if (!route || beat >= routeText[routeKey].length - 1) return;
    const id = setTimeout(() => E((b) => b + 1), 5000);
    return () => clearTimeout(id);
  }, [route, routeKey, beat]);
  function persist(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      N(
        t(
          "Storage unavailable; changes last for this session.",
          "साठवण उपलब्ध नाही; बदल सध्याच्या सत्रापुरते राहतील.",
        ),
      );
    }
  }
  function changeLang() {
    const v = mr ? "en" : "mr";
    L(v);
    persist("swarajya.lang", v);
  }
  function mark(f: Fort) {
    const v = visited.includes(f.slug)
      ? visited.filter((s) => s !== f.slug)
      : [...visited, f.slug];
    V(v);
    persist("swarajya.visited", JSON.stringify(v));
  }
  function url(slug?: string) {
    const path = slug ? `/fort/${slug}/` : "/";
    if (location.pathname !== path) history.pushState(null, "", path);
  }
  function stopStory() {
    J(false);
    K(false);
    M("");
    E(0);
  }
  function openDiorama(poiId?: string) {
    setDioramaPoi(poiId);
    D(true);
  }
  function pick(f: Fort) {
    stopStory();
    setSheetHeight(59);
    W(false);
    I(false);
    A(f);
    B("story");
    Z(false);
    setDioramaPoi(undefined);
    url(f.slug);
    search.current?.blur();
  }
  function closeFort() {
    A(null);
    url();
  }
  function browse() {
    stopStory();
    closeFort();
    W(false);
    I(true);
  }
  function startStory() {
    closeFort();
    W(false);
    I(false);
    H("all");
    Q("");
    M("");
    Y(1630);
    J(true);
    K(true);
  }
  function reset() {
    stopStory();
    closeFort();
    I(false);
    W(true);
    H("all");
    Q("");
    Y(1630);
    U((v) => v + 1);
  }
  function replayIntro() {
    stopStory();
    closeFort();
    I(false);
    W(true);
    setArrived(false);
    document.documentElement.dataset.intro = "play";
    setIntro(true);
  }
  function scrub(v: number) {
    closeFort();
    W(false);
    I(false);
    H("all");
    Q("");
    M("");
    Y(v);
    J(true);
    K(false);
  }
  function startRoute(f: Fort) {
    closeFort();
    W(false);
    I(false);
    J(false);
    K(false);
    M(f.slug);
    E(0);
  }
  function closeLayer() {
    if (diorama) {
      D(false);
      return;
    }
    if (passport) {
      P(false);
      return;
    }
    if (index) {
      I(false);
      Q("");
      return;
    }
    if (selected) {
      closeFort();
      return;
    }
    if (route || tour) {
      stopStory();
      return;
    }
    W(false);
  }
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (intro) return;
      if (e.key === "Escape" && !diorama && !passport) {
        closeLayer();
        search.current?.blur();
      }
      if (
        e.key === "/" &&
        !(e.target instanceof HTMLInputElement) &&
        !passport &&
        !diorama
      ) {
        e.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  });
  const filtered = forts.filter(
    (f) =>
      (filter === "all" ||
        (filter === "visited"
          ? visited.includes(f.slug)
          : f.type === filter)) &&
      [f.name.en, f.name.mr, f.district.en, f.district.mr, ...(f.aliases ?? [])]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  async function share(f: Fort) {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${f.name[lang]} · Swarajya 3D`,
          url: location.href,
        });
      } else {
        await navigator.clipboard.writeText(location.href);
        N(t("Fort link copied.", "किल्ल्याची लिंक कॉपी केली."));
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError"))
        N(
          t(
            "Use the address bar to copy this fort link.",
            "किल्ल्याची लिंक अ‍ॅड्रेस बारमधून कॉपी करा.",
          ),
        );
    }
  }
  return (
    <main className={`atlas ${mr ? "marathi" : ""}`}>
      <header className="mast">
        <button
          className="brand"
          onClick={reset}
          aria-label={t(
            "Swarajya 3D — return to atlas",
            "स्वराज्य 3D — नकाशावर परत जा",
          )}
        >
          <span className="brand-icon">
            <Castle size={25} />
          </span>
          <span>
            {t("Swarajya", "स्वराज्य")} <sup>3D</sup>
            <small>{t("THE FORT ATLAS", "दुर्गांचा नकाशा")}</small>
          </span>
        </button>
        <span className="mast-location">
          <span /> {t("MAHARASHTRA, INDIA", "महाराष्ट्र, भारत")}
        </span>
        <div className="search">
          <Search size={17} />
          <input
            aria-label={t("Search forts and districts", "किल्ले व जिल्हे शोधा")}
            ref={search}
            placeholder={t(
              "Find a fort or district…",
              "किल्ला किंवा जिल्हा शोधा…",
            )}
            value={query}
            onFocus={browse}
            onChange={(e) => {
              Q(e.target.value);
              I(true);
            }}
          />
          <kbd>/</kbd>
        </div>
        <button
          className="language"
          title={t("Switch to Marathi", "Switch to English")}
          onClick={changeLang}
        >
          {t("मराठी", "EN")}
        </button>
        <button className="passport-btn" onClick={() => P(true)}>
          <Stamp size={17} />
          <span>{t("Passport", "पासपोर्ट")}</span>
          <b>
            {visited.length}/{forts.length}
          </b>
        </button>
      </header>
      <section
        className="map-space"
        aria-label={t("Interactive fort atlas", "परस्परसंवादी दुर्ग नकाशा")}
      >
        <Relief
          key={home}
          forts={filtered}
          lang={lang}
          focus={route ? routeFocus : tour ? stage : selected}
          welcome={welcome}
          home={home}
          onPick={pick}
          onInteract={() => {
            W(false);
            if (intro) endIntro();
          }}
          trail={
            routeKey === "panhala" && beat > 0
              ? [bySlug("panhala")!, bySlug("vishalgad")!]
              : []
          }
          activeYear={tour ? year : null}
          onBasemap={setSatellite}
          awakening={intro}
        />
        {intro && <Awakening lang={lang} onDone={endIntro} />}
        <div className="map-heading">
          <span className="live-dot" />
          {satellite
            ? t("SATELLITE · SENTINEL-2", "उपग्रह · सेंटिनेल-2")
            : t("RELIEF ATLAS", "भूरूप नकाशा")}
          <i /> {t("PLATE 01", "पत्र ०१")}
        </div>
        <nav
          className="filters"
          aria-label={t("Filter forts", "किल्ल्यांची निवड")}
        >
          {(["all", "hill", "sea", "land", "visited"] as const).map((v, i) => {
            const Icon = [Layers3, Mountain, Waves, Castle, Bookmark][i];
            return (
              <button
                key={v}
                className={filter === v ? "active" : ""}
                aria-pressed={filter === v}
                onClick={() => {
                  browse();
                  H(v);
                }}
              >
                <Icon size={14} />
                {
                  [
                    t("All forts", "सर्व किल्ले"),
                    t("Hill", "गिरिदुर्ग"),
                    t("Sea", "जलदुर्ग"),
                    t("Land", "भुईकोट"),
                    t("Visited", "भेट दिलेले"),
                  ][i]
                }
              </button>
            );
          })}
        </nav>
        {welcome && (
          <section className={"hero" + (arrived ? " arrive" : "")}>
            <div className="hero-crest">
              <BhagwaFlag
                className="hero-flag"
                unfurlDelay={arrived ? 200 : undefined}
              />
              <div className="eyebrow brass">
                <span className="rule" />
                {t("THE SWARAJYA COLLECTION", "स्वराज्य दुर्गसंग्रह")}
              </div>
            </div>
            <h1>
              <span className="hero-mr" lang="mr">
                स्वराज्य
              </span>
              <span className="hero-en">
                {t("The Forts of Swarajya", "स्वराज्याचे दुर्गवैभव")}
              </span>
            </h1>
            <p>
              {t(
                "Explore the forts, strategy, and stories of Chhatrapati Shivaji Maharaj.",
                "छत्रपती शिवाजी महाराजांचे किल्ले, त्यांची दूरदृष्टी आणि स्वराज्याच्या कथा अनुभवा.",
              )}
            </p>
            <button className="primary hero-button" onClick={startStory}>
              <Play size={15} fill="currentColor" />
              {t("Play the 1630–1680 story", "१६३०–१६८० ची गाथा पहा")}
              <ArrowRight size={17} />
            </button>
            <button className="explore" onClick={browse}>
              <Compass size={17} />
              {t("Explore forts", "किल्ले पाहा")}
              <ChevronRight size={15} />
            </button>
            <div className="hero-foot">
              <span>15</span> {t("ICONIC FORTS", "ऐतिहासिक किल्ले")}
              <i /> <span>50</span> {t("YEARS OF HISTORY", "वर्षांचा इतिहास")}
              <button className="replay" onClick={replayIntro}>
                <RotateCcw size={12} />
                {t("Replay the awakening", "जागर पुन्हा पहा")}
              </button>
            </div>
          </section>
        )}
        {!welcome && !index && !selected && !tour && !route && (
          <button className="open-index chip" onClick={browse}>
            <BookOpen size={16} />
            {t("Fort index", "दुर्ग सूची")}
          </button>
        )}
        {index && (
          <aside className="index panel">
            <div className="section-head">
              <span className="eyebrow">
                {t("FIELD INDEX", "दुर्ग सूची")} / {pad(filtered.length)}
              </span>
              <button
                className="icon-btn"
                title={t("Close index", "सूची बंद करा")}
                onClick={() => {
                  I(false);
                  search.current?.blur();
                }}
              >
                <X />
              </button>
            </div>
            <h2>{t("Explore forts", "किल्ले पाहा")}</h2>
            <div className="index-scroll">
              {filtered.map((f) => (
                <button
                  className="index-row"
                  key={f.slug}
                  onClick={() => pick(f)}
                >
                  <span className={`type-icon ${f.type}`}>
                    {f.type === "hill" ? (
                      <Mountain />
                    ) : f.type === "sea" ? (
                      <Waves />
                    ) : (
                      <Castle />
                    )}
                  </span>
                  <span>
                    <b>{f.name[lang]}</b>
                    <small>
                      {kind(f)} · {f.district[lang]}
                    </small>
                  </span>
                  {visited.includes(f.slug) && <Check size={15} />}
                  <ChevronRight size={16} />
                </button>
              ))}
              {!filtered.length && (
                <p>
                  {t("No forts match this view.", "या निवडीत किल्ले नाहीत.")}{" "}
                  <button
                    className="text-btn"
                    onClick={() => {
                      Q("");
                      H("all");
                    }}
                  >
                    {t("Show all forts", "सर्व किल्ले पाहा")}
                  </button>
                </p>
              )}
            </div>
          </aside>
        )}
        {(tour || route) && (
          <section className="story-note panel" aria-live="polite">
            <div className="section-head">
              <span className="eyebrow">
                <AudioLines size={13} />
                {route
                  ? t("FIELD STORY", "दुर्गकथा")
                  : t("THE CHRONICLE", "कालगाथा")}
              </span>
              <button
                className="icon-btn"
                title={t("Close story", "कथा बंद करा")}
                onClick={stopStory}
              >
                <X />
              </button>
            </div>
            <small>
              {route
                ? `${pad(beat + 1)} / ${pad(routeText[routeKey].length)}`
                : year}
            </small>
            <h2>
              {route ? routeText[routeKey][beat][mr ? 1 : 0] : stop[mr ? 3 : 2]}
            </h2>
            <p>{route ? routeFocus?.story[lang] : stage?.story[lang]}</p>
            {route && routeKey === "panhala" && (
              <small>
                {t(
                  "Places connected schematically; not the historical path.",
                  "स्थळांची सांकेतिक जोडणी; ऐतिहासिक मार्ग नव्हे.",
                )}
              </small>
            )}
            <div className="note-actions">
              <button
                onClick={() =>
                  route
                    ? E(Math.max(0, beat - 1))
                    : scrub(
                        chronicle[Math.max(0, chronicle.indexOf(stop) - 1)][0],
                      )
                }
              >
                <ChevronLeft />
                {t("Previous", "मागे")}
              </button>
              <button
                onClick={() =>
                  route
                    ? E((beat + 1) % routeText[routeKey].length)
                    : scrub(
                        chronicle[Math.min(9, chronicle.indexOf(stop) + 1)][0],
                      )
                }
              >
                {t("Next", "पुढे")}
                <ChevronRight />
              </button>
            </div>
          </section>
        )}
        {selected && (
          <aside
            key={selected.slug}
            className="dossier panel"
            style={
              { "--sheet-height": `${sheetHeight}%` } as React.CSSProperties
            }
          >
            <div
              className="sheet-handle"
              role="slider"
              tabIndex={0}
              aria-label={t("Dossier height", "परिचयाची उंची")}
              aria-valuemin={35}
              aria-valuemax={83}
              aria-valuenow={Math.round(sheetHeight)}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault();
                  setSheetHeight((h) =>
                    Math.min(
                      83,
                      Math.max(35, h + (e.key === "ArrowUp" ? 8 : -8)),
                    ),
                  );
                }
              }}
              onPointerDown={(e) => {
                sheetDrag.current = {
                  y: e.clientY,
                  height: sheetHeight,
                  parentHeight:
                    e.currentTarget.closest(".map-space")!.clientHeight,
                };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                const s = sheetDrag.current;
                if (s)
                  setSheetHeight(
                    Math.min(
                      83,
                      Math.max(
                        35,
                        s.height + ((s.y - e.clientY) * 100) / s.parentHeight,
                      ),
                    ),
                  );
              }}
              onLostPointerCapture={() => {
                sheetDrag.current = null;
              }}
            >
              <span />
            </div>
            <div className="dossier-art">
              <Photo fort={selected} />
              <span className="plate">
                {t("FIELD DOSSIER", "दुर्ग परिचय")} /{" "}
                {pad(forts.indexOf(selected) + 1)}
              </span>
              <button
                className="icon-btn close-dossier"
                onClick={closeFort}
                title={t("Close dossier", "परिचय बंद करा")}
              >
                <X />
              </button>
            </div>
            <div className="dossier-body">
              <div className="eyebrow">
                <Flag size={12} /> {kind(selected)} · {selected.district[lang]}
              </div>
              <h2>{selected.name[lang]}</h2>
              <span className="alt-name">
                {selected.name[mr ? "en" : "mr"]}
              </span>
              <div className="coords">
                <span>
                  <Mountain size={13} />
                  {selected.elevation !== null
                    ? `${selected.elevation} m / ${Math.round(selected.elevation * 3.28084)} ft`
                    : t("Elevation unconfirmed", "उंची अपुष्ट")}
                </span>
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={googleLinks(selected).place}
                >
                  <MapPin size={13} />
                  {selected.coords[1].toFixed(3)}°,{" "}
                  {selected.coords[0].toFixed(3)}°<ExternalLink size={11} />
                </a>
              </div>
              <div className="dossier-tabs">
                {(["story", "architecture", "gallery", "visit"] as const).map(
                  (v, i) => (
                    <button
                      key={v}
                      aria-pressed={tab === v}
                      className={tab === v ? "chosen" : ""}
                      onClick={() => B(v)}
                    >
                      {
                        [
                          t("Story", "कथा"),
                          t("Architecture", "वास्तू"),
                          t("Gallery", "दालन"),
                          t("Visit & Map", "भेट व नकाशा"),
                        ][i]
                      }
                    </button>
                  ),
                )}
              </div>
              {tab === "story" ? (
                <>
                  <span className="record">
                    {selected.confidence === "verified"
                      ? t("Historical record", "ऐतिहासिक नोंद")
                      : selected.confidence === "tradition"
                        ? t("Popular tradition", "लोकपरंपरा")
                        : t("Historical uncertainty", "ऐतिहासिक मतभेद")}
                  </span>
                  <p>{selected.story[lang]}</p>
                  <div className="fact-grid">
                    <div>
                      <small>{t("KEY YEAR", "ऐतिहासिक वर्ष")}</small>
                      {selected.year ?? "—"}
                    </div>
                    <div>
                      <small>{t("KEY FIGURE", "प्रमुख व्यक्ती")}</small>
                      {selected.figure[lang]}
                    </div>
                  </div>
                  <button className="text-btn" onClick={() => Z(!deep)}>
                    <BookOpen size={14} />
                    {deep
                      ? t("Show less", "कमी पहा")
                      : t("Read deeper & sources", "अधिक माहिती व संदर्भ")}
                  </button>
                  {deep && (
                    <>
                      <p>
                        {selected.origin[lang]} {selected.event[lang]}
                      </p>
                      {selected.sources.map((s) => (
                        <a
                          className="source"
                          key={s.url}
                          href={s.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {s.label} <ExternalLink size={12} />
                        </a>
                      ))}
                    </>
                  )}
                  {routeSlugs.includes(selected.slug) && (
                    <button
                      className="wide-btn"
                      onClick={() => startRoute(selected)}
                    >
                      <Play size={14} />
                      {t("Watch regional story", "प्रादेशिक कथा पहा")}
                    </button>
                  )}
                </>
              ) : tab === "visit" ? (
                <>
                  <GoogleView fort={selected} lang={lang} />
                  <h3>{t("Planning your visit", "भेटीचे नियोजन")}</h3>
                  <p>{selected.visit[lang]}</p>
                  <b>{selected.difficulty[lang]}</b>
                  <p className="muted">
                    {t(
                      "Stay on marked paths, take litter home, and leave the stonework untouched.",
                      "चिन्हांकित वाटा वापरा, कचरा परत न्या आणि वास्तूंचे जतन करा.",
                    )}
                  </p>
                </>
              ) : tab === "architecture" ? (
                <>
                  <h3>{t("Reading the fort", "दुर्गाची रचना")}</h3>
                  <p>{selected.architecture[lang]}</p>
                  <ArchPreview
                    fort={selected}
                    lang={lang}
                    onOpenPoi={(poiId) => openDiorama(poiId)}
                  />
                </>
              ) : (
                <>
                  <div className="gallery-art">
                    <Photo fort={selected} />
                  </div>
                  <small>
                    {selected.media
                      ? t(
                          "Photography where available; field illustration otherwise.",
                          "छायाचित्र उपलब्ध नसल्यास सांकेतिक रेखाचित्र.",
                        )
                      : t(
                          "Original field illustration · interpretive, not to scale.",
                          "मूळ सांकेतिक रेखाचित्र · प्रमाणबद्ध नाही.",
                        )}
                  </small>
                </>
              )}
              <button className="diorama-launch" onClick={() => openDiorama()}>
                <Layers3 size={18} />
                {t("Explore real 3D layout", "प्रत्यक्ष ३डी रचना पहा")}
                <ArrowRight size={16} />
              </button>
              {nearbyForts[selected.slug] && (
                <div className="nearby-row">
                  <small>{t("EXPLORE NEXT", "पुढचा किल्ला")}</small>
                  <div>
                    {nearbyForts[selected.slug].map((ns) => {
                      const nf = bySlug(ns);
                      if (!nf) return null;
                      return (
                        <button
                          key={ns}
                          type="button"
                          onClick={() => pick(nf)}
                        >
                          {nf.name[lang]}
                          <ArrowRight size={12} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <footer className="dossier-actions">
              <button className="primary" onClick={() => mark(selected)}>
                {visited.includes(selected.slug) ? (
                  <Check size={16} />
                ) : (
                  <Stamp size={16} />
                )}{" "}
                {visited.includes(selected.slug)
                  ? t("Visited", "भेट दिली")
                  : t("Mark visited", "भेट नोंदवा")}
              </button>
              <button className="chip" onClick={() => share(selected)}>
                <Share2 size={15} />
                {t("Share fort", "शेअर करा")}
              </button>
            </footer>
          </aside>
        )}
        <div className="map-key">
          <i />
          {t("Fort location", "किल्ल्याचे स्थान")}
          <span />{" "}
          {satellite
            ? t("True-colour satellite", "खरे उपग्रह दृश्य")
            : t("Illustrated relief", "चित्रांकित भूरूप")}
        </div>
      </section>
      <footer className="chronicle">
        <button
          className="round-play"
          title={
            playing ? t("Pause story", "कथा थांबवा") : t("Play story", "कथा पहा")
          }
          onClick={() =>
            playing ? K(false) : tour && year < 1680 ? K(true) : startStory()
          }
        >
          {playing ? (
            <Pause size={18} />
          ) : (
            <Play size={17} fill="currentColor" />
          )}
        </button>
        <div className="chrono-title">
          <small>{t("INTERACTIVE TIMELINE", "परस्परसंवादी कालरेषा")}</small>
          <b>{t("The Chronicle", "कालगाथा")}</b>
        </div>
        <div className="rail">
          <div className="ticks">
            {[1630, 1640, 1650, 1660, 1670, 1680].map((y) => (
              <span key={y}>{y}</span>
            ))}
          </div>
          <input
            type="range"
            aria-label={t("Timeline year", "कालरेषेवरील वर्ष")}
            min={1630}
            max={1680}
            value={year}
            onChange={(e) => scrub(+e.target.value)}
            style={
              { "--progress": `${(year - 1630) * 2}%` } as React.CSSProperties
            }
          />
        </div>
        <button className="reset" onClick={reset}>
          <RotateCcw size={15} />
          <span>{t("Reset view", "मूळ दृश्य")}</span>
        </button>
      </footer>
      <dialog
        ref={dialog}
        className="passport-modal"
        onCancel={() => P(false)}
        onClick={(e) => {
          if (e.target === dialog.current) P(false);
        }}
        aria-labelledby="passport-heading"
      >
        <div className="passport-inner">
          <div className="section-head">
            <span className="eyebrow">
              <Stamp size={16} /> SWARAJYA 3D
            </span>
            <button
              className="icon-btn"
              title={t("Close passport", "पासपोर्ट बंद करा")}
              onClick={() => P(false)}
            >
              <X />
            </button>
          </div>
          <h2 id="passport-heading">{t("Fort Passport", "दुर्ग पासपोर्ट")}</h2>
          <div className="passport-progress">
            <b>{pad(visited.length)}</b> / {forts.length}{" "}
            <span>{t("forts visited", "किल्ल्यांना भेट")}</span>
          </div>
          <progress max={15} value={visited.length} />
          <div className="stamp-grid">
            {forts.map((f) => (
              <button
                className={visited.includes(f.slug) ? "stamped" : ""}
                key={f.slug}
                onClick={() => {
                  P(false);
                  pick(f);
                }}
              >
                {visited.includes(f.slug) ? (
                  <Check size={17} />
                ) : (
                  <Castle size={17} />
                )}{" "}
                {f.name[lang]}
              </button>
            ))}
          </div>
          <button
            className="primary"
            disabled={exporting}
            onClick={async () => {
              G(true);
              try {
                const file = await exportPassport(forts, visited, lang);
                setCard({ key: cardKey, file });
                N(
                  t(
                    "Passport PNG ready to save.",
                    "पासपोर्ट PNG जतन करण्यासाठी तयार.",
                  ),
                );
              } catch {
                N(
                  t(
                    "Could not generate the card. Try again.",
                    "कार्ड तयार झाले नाही. पुन्हा प्रयत्न करा.",
                  ),
                );
              } finally {
                G(false);
              }
            }}
          >
            <ArrowDownToLine size={17} />
            {exporting
              ? t("Exporting…", "तयार करत आहोत…")
              : t("Download story card", "स्टोरी कार्ड डाउनलोड करा")}
          </button>
          {card?.key === cardKey &&
            navigator.canShare?.({ files: [card.file] }) && (
              <button
                className="wide-btn"
                onClick={async () => {
                  try {
                    await navigator.share({
                      title: "Swarajya 3D",
                      files: [card.file],
                    });
                  } catch (error) {
                    if (!(
                      error instanceof DOMException &&
                      error.name === "AbortError"
                    ))
                      N(
                        t(
                          "Sharing unavailable. Use the downloaded PNG.",
                          "शेअर करणे उपलब्ध नाही. डाउनलोड केलेला PNG वापरा.",
                        ),
                      );
                  }
                }}
              >
                <Share2 size={16} />
                {t("Share passport PNG", "पासपोर्ट PNG शेअर करा")}
              </button>
            )}
          <small>
            1080 × 1920 PNG · {t("Saved on this device", "या उपकरणावर जतन केलेले")}
          </small>
          {notice && passport && <small role="status">{notice}</small>}
        </div>
      </dialog>
      {diorama && selected && (
        <Diorama
          fort={selected}
          lang={lang}
          initialPoiId={dioramaPoi}
          onClose={() => {
            D(false);
            setDioramaPoi(undefined);
          }}
        />
      )}
      {notice && !passport && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </main>
  );
}
