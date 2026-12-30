"use client";
import { useEffect, useRef, useState } from "react";
import type { Map as GLMap } from "maplibre-gl";
import {
  Flag,
  Minus,
  Plus,
  RotateCcw,
  Layers3,
  Satellite,
  Map as MapIcon,
} from "lucide-react";
import type { Fort, Lang } from "../data/types";
import { forts } from "../data/forts";
import { Engraving } from "./Engraving";
import { awakeningOrder } from "../lib/awakening";

type Props = {
  forts: Fort[];
  lang: Lang;
  focus: Fort | null;
  onPick: (f: Fort) => void;
  home: number;
  welcome: boolean;
  onInteract: () => void;
  trail: Fort[];
  activeYear: number | null;
  onBasemap?: (satellite: boolean) => void;
  awakening?: boolean;
};
const dawn = {
  "sky-color": "#17263a",
  "horizon-color": "#f2a65a",
  "fog-color": "#e9b98a",
  "sky-horizon-blend": 0.62,
  "horizon-fog-blend": 0.7,
  "fog-ground-blend": 0.82,
  "atmosphere-blend": 0,
};
const night = {
  ...dawn,
  "sky-color": "#04060c",
  "horizon-color": "#3a1f14",
  "fog-color": "#1a120c",
};
const mix = (a: string, b: string, k: number) =>
  "#" +
  [1, 3, 5]
    .map((i) =>
      Math.round(
        parseInt(a.slice(i, i + 2), 16) * (1 - k) +
          parseInt(b.slice(i, i + 2), 16) * k,
      )
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
const bounds = [67.5, 12.5545635286, 78.75, 23.2413461024] as [
  number,
  number,
  number,
  number,
];
const image = "/terrain/konkan.webp";
const satelliteTiles =
  "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg";
const demTiles =
  "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";
export type Basemap = "satellite" | "atlas";
const merc = (v: number) =>
  (1 - Math.asinh(Math.tan((v * Math.PI) / 180)) / Math.PI) / 2;
const illustrated = ["raigad", "shivneri", "sindhudurg", "panhala"];
const geography = [
  ["Arabian Sea", "अरबी समुद्र", 72.08, 17.32, "water"],
  ["SAHYADRI", "सह्याद्री", 74.2, 17.66, "ridge"],
  ["DECCAN PLATEAU", "दख्खनचे पठार", 75.5, 17.96, "plateau"],
  ["K O N K A N", "कोकण", 73.27, 17.34, "coast"],
  ["PUNE", "पुणे", 73.856, 18.52, "city"],
  ["MUMBAI", "मुंबई", 72.85, 19.08, "city"],
] as const;
const anchors: [number, number][] = [
  ...forts.map((f) => f.coords),
  ...geography.map(([, , x, y]): [number, number] => [x, y]),
];
const priority = [
  "raigad",
  "shivneri",
  "sindhudurg",
  "panhala",
  "sinhagad",
  "vijaydurg",
  "suvarnadurg",
  "purandar",
  "pratapgad",
  "lohagad",
  "kolaba",
  "torna",
  "rajgad",
  "chakan",
  "vishalgad",
];
function framing(w: number, h: number, welcome: boolean) {
  const mobile = w < 720;
  return {
    center: (mobile
      ? [73.52, welcome ? 17.4 : 17.92]
      : [welcome ? 72.62 : 73.4, 17.93]) as [number, number],
    zoom: Math.max(
      6.15,
      Math.min(7.65, Math.log2((Math.max(480, h) * 360) / (4.7 * 512))),
    ),
    pitch: mobile ? 25 : 34,
    bearing: -9,
  };
}
export default function Relief(p: Props) {
  const host = useRef<HTMLDivElement>(null),
    live = useRef<GLMap | null>(null),
    newest = useRef(p);
  const [size, S] = useState([1280, 760]),
    [positions, F] = useState<Record<string, number[]>>({}),
    [ready, R] = useState(false),
    [failure, E] = useState(false),
    [flat, T] = useState(false),
    [offset, O] = useState(0);
  const [fallbackPan, G] = useState([0, 0]);
  const [basemap, setBasemap] = useState<Basemap>("satellite");
  const basemapRef = useRef<Basemap>("satellite"),
    hdDown = useRef(false);
  const drag = useRef<number[] | null>(null);
  useEffect(() => {
    newest.current = p;
  }, [p]);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (localStorage.getItem("swarajya-basemap") === "atlas")
        setBasemap("atlas");
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    basemapRef.current = basemap;
    const m = live.current;
    if (!m || !ready) return;
    const sat = basemap === "satellite";
    const hd = sat && !hdDown.current;
    for (const id of ["satellite", "roads", "places"])
      m.setLayoutProperty(id, "visibility", sat ? "visible" : "none");
    m.setLayoutProperty("shade", "visibility", hd ? "visible" : "none");
    m.setLayoutProperty("plate", "visibility", sat ? "none" : "visible");
    m.setTerrain({
      source: hd ? "hd" : "elevation",
      exaggeration: hd ? 1.35 : 1.5,
    });
    m.setMaxZoom(sat ? 15 : 11);
  }, [basemap, ready]);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      S([entry.contentRect.width, entry.contentRect.height]),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    let cancelled = false;
    let m: GLMap | undefined;
    async function boot() {
      try {
        const lib = await import("maplibre-gl");
        if (cancelled || !host.current) return;
        const w = host.current.clientWidth,
          h = host.current.clientHeight;
        const sat = basemapRef.current === "satellite";
        const show = (on: boolean) =>
          ({ visibility: on ? "visible" : "none" }) as const;
        m = new lib.Map({
          container: host.current,
          ...framing(w, h, newest.current.welcome),
          minZoom: 5.8,
          maxZoom: 15,
          maxPitch: 70,
          maxBounds: [
            [68, 13],
            [78, 23],
          ],
          attributionControl: false,
          pixelRatio: Math.min(
            devicePixelRatio,
            w < 720 || matchMedia("(prefers-reduced-motion: reduce)").matches
              ? 1.25
              : 2,
          ),
          canvasContextAttributes: { antialias: false },
          style: {
            version: 8,
            sources: {
              plate: {
                type: "image",
                url: image,
                coordinates: [
                  [bounds[0], bounds[3]],
                  [bounds[2], bounds[3]],
                  [bounds[2], bounds[1]],
                  [bounds[0], bounds[1]],
                ],
              },
              elevation: {
                type: "raster-dem",
                tiles: [location.origin + "/terrain/{z}/{x}/{y}.png"],
                bounds,
                minzoom: 5,
                maxzoom: 8,
                tileSize: 256,
                encoding: "terrarium",
              },
              hd: {
                type: "raster-dem",
                tiles: [demTiles],
                minzoom: 0,
                maxzoom: 12,
                tileSize: 256,
                encoding: "terrarium",
              },
              shade: {
                type: "raster-dem",
                tiles: [demTiles],
                maxzoom: 12,
                tileSize: 256,
                encoding: "terrarium",
              },
              satellite: {
                type: "raster",
                tiles: [satelliteTiles],
                tileSize: 256,
                maxzoom: 14,
              },
              osm: {
                type: "vector",
                url: "https://tiles.openfreemap.org/planet",
              },
            },
            glyphs:
              "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
            layers: [
              {
                id: "sea",
                type: "background",
                paint: { "background-color": "#10393e" },
              },
              {
                id: "plate",
                type: "raster",
                source: "plate",
                layout: show(!sat),
                paint: { "raster-fade-duration": 0 },
              },
              {
                id: "satellite",
                type: "raster",
                source: "satellite",
                layout: show(sat),
                paint: {
                  "raster-saturation": -0.08,
                  "raster-contrast": 0.12,
                  "raster-brightness-max": 0.94,
                  "raster-fade-duration": 220,
                },
              },
              {
                id: "shade",
                type: "hillshade",
                source: "shade",
                layout: show(sat),
                paint: {
                  "hillshade-exaggeration": 0.28,
                  "hillshade-shadow-color": "#1d1a12",
                  "hillshade-highlight-color": "#fff7df",
                  "hillshade-illumination-direction": 315,
                },
              },
              {
                id: "roads",
                type: "line",
                source: "osm",
                "source-layer": "transportation",
                minzoom: 9,
                filter: [
                  "in",
                  ["get", "class"],
                  ["literal", ["motorway", "trunk", "primary", "secondary"]],
                ],
                layout: { ...show(sat), "line-cap": "round" },
                paint: {
                  "line-color": "#ffe1a0",
                  "line-opacity": 0.55,
                  "line-width": [
                    "interpolate",
                    ["linear"],
                    ["zoom"],
                    9,
                    0.5,
                    14,
                    2.2,
                  ],
                },
              },
              {
                id: "places",
                type: "symbol",
                source: "osm",
                "source-layer": "place",
                minzoom: 9.5,
                filter: [
                  "in",
                  ["get", "class"],
                  ["literal", ["city", "town", "village"]],
                ],
                layout: {
                  ...show(sat),
                  "text-field": [
                    "coalesce",
                    ["get", "name:en"],
                    ["get", "name"],
                  ],
                  "text-font": ["Noto Sans Regular"],
                  "text-size": [
                    "match",
                    ["get", "class"],
                    "city",
                    13,
                    "town",
                    11.5,
                    10.5,
                  ],
                  "text-letter-spacing": 0.04,
                  "text-max-width": 8,
                },
                paint: {
                  "text-color": "#fff8e6",
                  "text-halo-color": "rgba(20,18,12,.78)",
                  "text-halo-width": 1.4,
                  "text-opacity": 0.82,
                },
              },
            ],
            terrain: {
              source: sat ? "hd" : "elevation",
              exaggeration: sat ? 1.35 : 1.5,
            },
            sky: newest.current.awakening ? night : dawn,
          },
        });
        live.current = m;
        let last = "";
        const update = () => {
          if (!m || cancelled) return;
          const next = anchors.map((c) => {
            const point = m!.project(c);
            return [c.join(","), [point.x, point.y]] as [string, number[]];
          });
          const key = next.map(([, [x, y]]) => `${x | 0},${y | 0}`).join();
          if (key === last) return;
          last = key;
          F(Object.fromEntries(next));
        };
        let booted = false;
        let queued = 0;
        m.on("move", update);
        // Terrain tiles can arrive after movement ends and lift the surface.
        m.on("render", () => {
          if (!queued && !m!.isMoving())
            queued = requestAnimationFrame(() => {
              queued = 0;
              update();
            });
        });
        m.on("style.load", () => {
          booted = true;
          R(true);
          update();
        });
        m.on("dragstart", () => newest.current.onInteract());
        m.on("webglcontextlost", () => {
          E(true);
          R(false);
          live.current = null;
        });
        const misses: Record<string, number> = {};
        m.on("error", (e) => {
          if (cancelled) return;
          const source = (e as { sourceId?: string }).sourceId;
          if (source) {
            misses[source] = (misses[source] ?? 0) + 1;
            if (
              (source === "hd" || source === "shade") &&
              !hdDown.current &&
              (misses.hd ?? 0) + (misses.shade ?? 0) >= 4
            ) {
              m!.setTerrain({ source: "elevation", exaggeration: 1.5 });
              m!.setLayoutProperty("shade", "visibility", "none");
              hdDown.current = true;
            }
            if (source === "satellite" && misses.satellite === 8)
              setBasemap("atlas");
            return;
          }
          if (booted) {
            console.warn("Atlas map warning:", e.error?.message);
            return;
          }
          console.warn("Atlas terrain unavailable:", e.error?.message);
          E(true);
          R(false);
          live.current = null;
        });
      } catch (err) {
        if (!cancelled) {
          console.warn("Using illustrated atlas:", err);
          E(true);
        }
      }
    }
    void boot();
    return () => {
      cancelled = true;
      live.current = null;
      m?.remove();
    };
  }, []);
  useEffect(() => {
    const m = live.current;
    if (!m || !ready) return;
    const home = framing(
      m.getContainer().clientWidth,
      m.getContainer().clientHeight,
      p.welcome,
    );
    const mobile = m.getContainer().clientWidth < 720;
    const f = p.focus;
    const fly = f && basemap === "satellite";
    const cw = m.getContainer().clientWidth,
      ch = m.getContainer().clientHeight;
    const shift: [number, number] = mobile
      ? [0, -ch * 0.23]
      : [-Math.min(185, cw * 0.16), 0];
    m[fly ? "flyTo" : "easeTo"]({
      ...home,
      ...(f
        ? {
            center: f.coords,
            zoom:
              basemap === "satellite"
                ? f.type === "sea"
                  ? 13.4
                  : f.type === "land"
                    ? 14
                    : 12.7
                : f.type === "sea"
                  ? 9
                  : f.slug === "raigad"
                    ? 9.2
                    : 8.65,
            pitch: flat
              ? 0
              : f.type === "land"
                ? 27
                : f.type === "sea"
                  ? 37
                  : basemap === "satellite"
                    ? 58
                    : 48,
            bearing:
              f.type === "sea"
                ? -18
                : f.slug === "torna"
                  ? 35
                  : f.slug === "sinhagad"
                    ? -24
                    : 12,
            offset: shift,
          }
        : { pitch: flat ? 0 : home.pitch }),
      duration: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : fly
          ? 2600
          : 1400,
    });
    if (!f) return;
    // With high pitch over tall terrain the camera centre sits at the wrong
    // altitude, so once tiles settle, nudge the fort onto its intended spot.
    let touched = false,
      tries = 0,
      timer = 0;
    const onStart = (e: { originalEvent?: unknown }) => {
      if (e.originalEvent) touched = true;
    };
    const settle = () => {
      clearTimeout(timer);
      m.off("idle", settle);
      if (touched) return;
      const pt = m.project(f.coords);
      const dx = pt.x - (cw / 2 + shift[0]),
        dy = pt.y - (ch / 2 + shift[1]);
      if (Math.hypot(dx, dy) > 10 && tries++ < 3) {
        m.once("moveend", arm);
        m.panBy([dx, dy], { duration: 500 });
      }
    };
    // Terrain tiles may keep streaming, so don't wait for idle forever.
    const arm = () => {
      m.once("idle", settle);
      timer = window.setTimeout(settle, 1400);
    };
    m.on("movestart", onStart);
    m.once("moveend", arm);
    return () => {
      clearTimeout(timer);
      m.off("movestart", onStart);
      m.off("moveend", arm);
      m.off("idle", settle);
    };
  }, [p.focus, p.home, p.welcome, ready, flat, basemap]);
  const awakening = !!p.awakening,
    played = useRef(false);
  useEffect(() => {
    const m = live.current;
    if (!m || !ready) return;
    const el = m.getContainer();
    const home = framing(el.clientWidth, el.clientHeight, p.welcome);
    if (!awakening) {
      m.setSky(dawn);
      if (played.current) {
        played.current = false;
        m.easeTo({ ...home, duration: 2400 });
      }
      return;
    }
    played.current = true;
    // Night over the Sahyadri: the camera sweeps low across the fort belt
    // while dawn breaks, then settles on the welcome view when it ends.
    const belt: [number, number] = [73.6, 17.72],
      mobile = el.clientWidth < 720;
    m.jumpTo({
      center: [belt[0] - 0.35, belt[1] - 0.55],
      zoom: home.zoom - 0.05,
      pitch: 66,
      bearing: -40,
    });
    m.easeTo({
      center: belt,
      zoom: home.zoom + (mobile ? -0.15 : 0.05),
      pitch: 46,
      bearing: -12,
      offset: mobile
        ? [0, el.clientHeight * 0.2]
        : [Math.min(160, el.clientWidth * 0.12), 0],
      duration: 8800,
      easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
    });
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - start - 2400) / 5600));
      m.setSky({
        ...dawn,
        "sky-color": mix(night["sky-color"], dawn["sky-color"], k),
        "horizon-color": mix(night["horizon-color"], dawn["horizon-color"], k),
        "fog-color": mix(night["fog-color"], dawn["fog-color"], k),
      });
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // The welcome framing is read once when the intro starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [awakening, ready]);
  const [w, h] = size,
    home = framing(w, h, p.welcome),
    scale = 512 * 2 ** ((p.focus ? 8 : home.zoom) + offset);
  const center = p.focus?.coords ?? home.center;
  const fallback = (c: number[]) => [
    ((c[0] - center[0]) / 360) * scale +
      w * (p.focus && w >= 720 ? 0.37 : 0.5) +
      fallbackPan[0],
    (merc(c[1]) - merc(center[1])) * scale +
      h * (p.focus && w < 720 ? 0.3 : 0.5) +
      fallbackPan[1],
  ];
  function xy(c: [number, number]) {
    return (ready && !failure && positions[c.join(",")]) || fallback(c);
  }
  const northwest = fallback([bounds[0], bounds[3]]),
    southeast = fallback([bounds[2], bounds[1]]);
  const labels: { x: number; y: number }[] = [];
  const points = [...p.forts]
    .sort(
      (a, b) =>
        (a.slug === p.focus?.slug ? -100 : priority.indexOf(a.slug)) -
        (b.slug === p.focus?.slug ? -100 : priority.indexOf(b.slug)),
    )
    .map((f) => {
      const [x, y] = xy(f.coords);
      const label = !labels.some(
        (l) =>
          Math.abs(x - l.x) < (w < 720 ? 83 : 102) && Math.abs(y - l.y) < 34,
      );
      if (label) labels.push({ x, y });
      return { f, x, y, label };
    });
  const mr = p.lang === "mr";
  const satelliteOn = basemap === "satellite" && ready && !failure;
  const report = p.onBasemap;
  useEffect(() => report?.(satelliteOn), [report, satelliteOn]);
  function zoom(by: number) {
    if (live.current && !failure)
      live.current.zoomTo(
        Math.max(
          5.8,
          Math.min(
            basemap === "satellite" ? 15 : 11,
            live.current.getZoom() + by,
          ),
        ),
        { duration: 250 },
      );
    else O((n) => Math.max(-1, Math.min(3, n + by)));
  }
  return (
    <div
      className={"relief" + (awakening ? " awakening" : "")}
      data-mode={ready && !failure ? "terrain" : "illustrated"}
      data-basemap={satelliteOn ? "satellite" : "atlas"}
    >
      <div
        className="fallback-map"
        style={{
          backgroundImage: `url(${image})`,
          backgroundPosition: `${northwest[0]}px ${northwest[1]}px`,
          backgroundSize: `${southeast[0] - northwest[0]}px ${southeast[1] - northwest[1]}px`,
        }}
        onPointerDown={(e) => {
          drag.current = [e.clientX, e.clientY, ...fallbackPan];
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current) {
            const [x, y, a, b] = drag.current;
            G([a + e.clientX - x, b + e.clientY - y]);
          }
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
      />
      <div
        ref={host}
        className="map-host"
        style={{
          opacity: ready && !failure ? 1 : 0,
          pointerEvents: failure ? "none" : undefined,
        }}
      />
      <div className="map-grain" />
      <div className={"map-shade " + (p.welcome ? "opening" : "")} />
      {awakening && (
        <>
          <div className="night-veil" aria-hidden="true" />
          <div className="valley-mist" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <svg className="beacon-line" aria-hidden="true">
            <polyline
              pathLength="1"
              points={awakeningOrder
                .map((slug) =>
                  xy(forts.find((f) => f.slug === slug)!.coords).join(","),
                )
                .join(" ")}
            />
          </svg>
        </>
      )}
      <div className="map-writing" aria-hidden="true">
        {geography.map(([en, mt, x, y, cls]) => {
          const pos = xy([x, y]);
          return (
            <span
              key={en}
              className={cls}
              style={{ left: pos[0], top: pos[1] }}
            >
              {mr ? mt : en}
            </span>
          );
        })}
      </div>
      {p.trail.length > 1 && (
        <svg className="route-line" aria-hidden="true">
          <polyline
            key={p.trail.map((f) => f.slug).join("-")}
            className="journey"
            pathLength="1"
            points={p.trail.map((f) => xy(f.coords).join(",")).join(" ")}
            fill="none"
            stroke="#ffe6a8"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="1"
          />
        </svg>
      )}
      {points
        .filter(({ x, y }) => x > -80 && x < w + 80 && y > -30 && y < h + 40)
        .map(({ f, x, y, label }) => (
          <button
            key={f.slug}
            aria-label={f.name[p.lang]}
            title={f.name[p.lang]}
            className={`pin ${label ? "named" : ""} ${f.type} ${f.slug === p.focus?.slug ? "selected" : ""} ${p.activeYear !== null && f.year !== null && f.year > p.activeYear ? "later" : ""}`}
            style={
              {
                left: x,
                top: y,
                "--i": awakeningOrder.indexOf(f.slug),
              } as React.CSSProperties
            }
            onClick={() => p.onPick(f)}
          >
            {label &&
              !satelliteOn &&
              illustrated.includes(f.slug) &&
              (!p.focus || p.focus === f) && (
                <span className="map-engraving">
                  <Engraving sea={f.type === "sea"} />
                </span>
              )}
            <span className="pin-dot">
              {label && <Flag size={10} fill="currentColor" />}
            </span>
            {label && <b>{f.name[p.lang]}</b>}
          </button>
        ))}
      <div className="map-tools">
        <span className="north" aria-hidden="true">
          N
          <svg viewBox="0 0 40 48" fill="none">
            <circle cx="20" cy="24" r="12" stroke="#f6e5ba" strokeWidth=".8" />
            <path
              d="m20 2 5 18 13 4-13 4-5 18-5-18-13-4 13-4Z"
              fill="#ecd7a7"
              stroke="#7a5521"
            />
            <path
              d="M20 2v22l5-4Zm18 22H20l5 4ZM20 46V24l-5 4ZM2 24h18l-5-4Z"
              fill="#c8470f"
            />
          </svg>
        </span>
        <div>
          <button title={mr ? "जवळ पहा" : "Zoom in"} onClick={() => zoom(0.65)}>
            <Plus />
          </button>
          <button
            title={mr ? "दूर पहा" : "Zoom out"}
            onClick={() => zoom(-0.65)}
          >
            <Minus />
          </button>
        </div>
        <button
          title={mr ? "दृश्य बदला" : "Change perspective"}
          onClick={() => {
            if (!failure) T(!flat);
            else {
              G([0, 0]);
              O(0);
            }
          }}
        >
          {failure ? <RotateCcw /> : <Layers3 />}
        </button>
      </div>
      {!failure && (
        <div className="basemap-switch" role="group" aria-label="Basemap">
          {(["satellite", "atlas"] as const).map((b) => (
            <button
              key={b}
              aria-pressed={basemap === b}
              onClick={() => {
                setBasemap(b);
                localStorage.setItem("swarajya-basemap", b);
              }}
            >
              {b === "satellite" ? <Satellite /> : <MapIcon />}
              <span>
                {b === "satellite"
                  ? mr
                    ? "उपग्रह"
                    : "Satellite"
                  : mr
                    ? "नकाशा"
                    : "Atlas"}
              </span>
            </button>
          ))}
        </div>
      )}
      <span className="attribution">
        {satelliteOn && (
          <>
            <a href="https://s2maps.eu" target="_blank" rel="noreferrer">
              Sentinel-2 cloudless – s2maps.eu
            </a>{" "}
            by EOX IT Services GmbH (Contains modified Copernicus Sentinel data
            2016) ·{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
            >
              © OpenStreetMap
            </a>{" "}
            ·{" "}
            <a href="https://openfreemap.org" target="_blank" rel="noreferrer">
              OpenFreeMap
            </a>{" "}
            ·{" "}
          </>
        )}
        Relief:{" "}
        <a
          href="https://registry.opendata.aws/terrain-tiles/"
          target="_blank"
          rel="noreferrer"
        >
          AWS Terrain Tiles
        </a>{" "}
        · SRTM / ETOPO1 {failure && " · 2D"}
      </span>
    </div>
  );
}
