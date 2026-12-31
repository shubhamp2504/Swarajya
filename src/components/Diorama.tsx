"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Fort, Lang } from "../data/types";
import { landmarkNotes } from "../data/landmarks";
import css from "./Diorama.module.css";

type Props = {
  fort: Fort;
  lang: Lang;
  initialPoiId?: string;
  onClose: () => void;
};

type StyleMode = "satellite" | "relief";

type LayoutFeature =
  | {
      type: "Feature";
      geometry: { type: "Point"; coordinates: [number, number] };
      properties: {
        kind: "poi";
        id: string;
        name: string;
        mr?: string;
        cat: string;
        ele?: number;
      };
    }
  | {
      type: "Feature";
      geometry: { type: "LineString"; coordinates: [number, number][] };
      properties: { kind: "wall" | "trail" | "steps"; name?: string };
    }
  | {
      type: "Feature";
      geometry: { type: "Polygon"; coordinates: [number, number][][] };
      properties: { kind: "water" | "building"; name?: string };
    };

type LayoutData = {
  slug: string;
  center: [number, number];
  stats: { wall: number; hectares: number };
  type: "FeatureCollection";
  features: LayoutFeature[];
};

type ResolvedPoi = {
  id: string;
  coords: [number, number];
  cat: string;
  ele?: number;
  en: [string, string];
  mr: [string, string];
};

type BBox = {
  west: number;
  south: number;
  east: number;
  north: number;
  cx: number;
  cy: number;
  spanXM: number;
  spanYM: number;
  metersPerUnit: number;
};

const SCENE_SPAN = 14;
const TILE_SIZE = 256;

const ui = {
  en: {
    study: "REAL 3D LAYOUT",
    close: "Close",
    satellite: "Satellite",
    relief: "Relief model",
    walls: "Ramparts",
    water: "Water",
    buildings: "Structures",
    trails: "Paths",
    drag: "Drag to orbit · Scroll or pinch to zoom",
    loading: "Loading real terrain & fort layout…",
    sound: "Ambient",
    noSound: "No audio",
    left: "Rotate left",
    right: "Rotate right",
    reset: "Reset view",
    landmarks: "Mapped landmarks",
    overview: "Overview",
    prev: "Prev",
    next: "Next",
    ramparts: "mapped walls",
    area: "enclosure",
    fallbackNote: "Offline elevation fallback · showing surveyed 2D layout",
    creditPrefix: "Real terrain & footprints:",
  },
  mr: {
    study: "प्रत्यक्ष ३डी रचना",
    close: "बंद करा",
    satellite: "उपग्रह",
    relief: "भूरूप प्रतिकृती",
    walls: "तटबंदी",
    water: "तलाव/टाकी",
    buildings: "वास्तू",
    trails: "वाटा",
    drag: "फिरवण्यासाठी ओढा · झूम करण्यासाठी स्क्रोल करा",
    loading: "प्रत्यक्ष भूरूप आणि गडाची रचना लोड होत आहे…",
    sound: "परिसर ध्वनी",
    noSound: "ध्वनी नाही",
    left: "डावीकडे फिरवा",
    right: "उजवीकडे फिरवा",
    reset: "मूळ दृश्य",
    landmarks: "नोंदवलेली ठिकाणे",
    overview: "आढावा",
    prev: "मागे",
    next: "पुढे",
    ramparts: "तटबंदी",
    area: "क्षेत्र",
    fallbackNote: "उंची उपलब्ध नाही · उपलब्ध प्रत्यक्ष आराखडा दाखवत आहे",
    creditPrefix: "प्रत्यक्ष भूरूप व आराखडा:",
  },
};

const catLabels: Record<string, { en: string; mr: string }> = {
  gate: { en: "Gateway", mr: "दरवाजा" },
  bastion: { en: "Bastion", mr: "बुरुज" },
  water: { en: "Water", mr: "जलसाठा" },
  temple: { en: "Temple", mr: "मंदिर" },
  memorial: { en: "Memorial", mr: "समाधी / स्मारक" },
  monument: { en: "Monument", mr: "स्मारक" },
  structure: { en: "Structure", mr: "वास्तू" },
  viewpoint: { en: "Viewpoint", mr: "टोक / दर्शन" },
  cave: { en: "Cave", mr: "गुहा" },
  peak: { en: "Summit", mr: "माथा" },
  site: { en: "Site", mr: "स्थान" },
  overview: { en: "Fort Layout", mr: "गड रचना" },
};

// Web Mercator helpers in [0, 1] world space
const lonToMX = (lon: number) => (lon + 180) / 360;
const latToMY = (lat: number) => {
  const rad = (lat * Math.PI) / 180;
  return (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2;
};
const mXToLon = (x: number) => x * 360 - 180;
const mYToLat = (y: number) =>
  (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;

function computeBBox(fort: Fort, layout: LayoutData): BBox {
  let minLon = Infinity,
    maxLon = -Infinity,
    minLat = Infinity,
    maxLat = -Infinity;

  const include = ([lon, lat]: [number, number]) => {
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  };

  // Focus tightly on core fort features (ignore long approach trails)
  for (const ft of layout.features) {
    if (ft.properties.kind === "trail" || ft.properties.kind === "steps") continue;
    if (ft.geometry.type === "Point") include(ft.geometry.coordinates);
    else if (ft.geometry.type === "LineString")
      ft.geometry.coordinates.forEach((c) => include(c));
    else ft.geometry.coordinates[0].forEach((c) => include(c));
  }

  if (!Number.isFinite(minLon)) {
    include(fort.coords);
  }

  const cosLat = Math.cos((fort.coords[1] * Math.PI) / 180);
  const cx = (minLon + maxLon) / 2;
  const cy = (minLat + maxLat) / 2;
  let wM = (maxLon - minLon) * 111320 * cosLat;
  let hM = (maxLat - minLat) * 110540;

  // Give generous context around cliffs / coastline so the relief reads vividly
  const minSpan = fort.type === "sea" ? 560 : fort.type === "land" ? 440 : 760;
  const padFactor = fort.type === "hill" ? 1.45 : 1.55;
  wM = Math.max(minSpan, wM * padFactor);
  hM = Math.max(minSpan, hM * padFactor);

  // Cap huge expanses (e.g. Panhala/Purandar wide rings) lightly to keep DEM & texture sharp
  const maxSpan = 4200;
  const maxDim = Math.max(wM, hM);
  if (maxDim > maxSpan) {
    const s = maxSpan / maxDim;
    wM *= s;
    hM *= s;
  }

  // Keep diorama rectangular (max 1.55:1 aspect) so it sits beautifully on the stage
  if (wM / hM > 1.55) hM = wM / 1.55;
  if (hM / wM > 1.55) wM = hM / 1.55;

  const dLon = wM / (111320 * cosLat) / 2;
  const dLat = hM / 110540 / 2;

  return {
    west: cx - dLon,
    east: cx + dLon,
    south: cy - dLat,
    north: cy + dLat,
    cx,
    cy,
    spanXM: wM,
    spanYM: hM,
    metersPerUnit: Math.max(wM, hM) / SCENE_SPAN,
  };
}

function chooseZoom(maxSpanM: number, lat: number, maxTilesPerAxis: number, maxZoom: number) {
  const cosLat = Math.cos((lat * Math.PI) / 180);
  for (let z = maxZoom; z >= 11; z--) {
    const tileMeters = (40075016.686 * cosLat) / Math.pow(2, z);
    const needed = Math.ceil(maxSpanM / tileMeters) + 1;
    if (needed <= maxTilesPerAxis) return z;
  }
  return 12;
}

function loadTileImage(url: string, signal: AbortSignal): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    const done = (val: HTMLImageElement | null) => {
      signal.removeEventListener("abort", onAbort);
      resolve(val);
    };
    const onAbort = () => {
      img.src = "";
      done(null);
    };
    signal.addEventListener("abort", onAbort, { once: true });
    img.onload = () => done(img);
    img.onerror = () => done(null);
    img.src = url;
  });
}

async function fetchStitchedTiles(
  bbox: BBox,
  zoom: number,
  urlFor: (z: number, x: number, y: number) => string,
  signal: AbortSignal,
): Promise<{
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  x0: number;
  y0: number;
  cols: number;
  rows: number;
  zoom: number;
  okCount: number;
} | null> {
  const n = Math.pow(2, zoom);
  const x0 = Math.floor(lonToMX(bbox.west) * n);
  const x1 = Math.floor(lonToMX(bbox.east) * n);
  const y0 = Math.floor(latToMY(bbox.north) * n);
  const y1 = Math.floor(latToMY(bbox.south) * n);
  const cols = x1 - x0 + 1;
  const rows = y1 - y0 + 1;

  const canvas = document.createElement("canvas");
  canvas.width = cols * TILE_SIZE;
  canvas.height = rows * TILE_SIZE;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  const jobs: Promise<void>[] = [];
  let okCount = 0;
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      const col = tx - x0;
      const row = ty - y0;
      jobs.push(
        loadTileImage(urlFor(zoom, tx, ty), signal).then((img) => {
          if (!img || signal.aborted) return;
          ctx.drawImage(img, col * TILE_SIZE, row * TILE_SIZE);
          okCount++;
        }),
      );
    }
  }
  await Promise.all(jobs);
  if (signal.aborted || okCount === 0) return null;
  return { canvas, ctx, x0, y0, cols, rows, zoom, okCount };
}

function buildReliefTexture(
  grid: Float32Array,
  segs: number,
  minEle: number,
  maxEle: number,
  sea: boolean,
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const d = img.data;
  const range = Math.max(12, maxEle - minEle);

  const sample = (u: number, v: number) => {
    const gx = Math.min(segs, Math.max(0, u * segs));
    const gz = Math.min(segs, Math.max(0, v * segs));
    const ix = Math.floor(gx);
    const iz = Math.floor(gz);
    const ix1 = Math.min(segs, ix + 1);
    const iz1 = Math.min(segs, iz + 1);
    const fx = gx - ix;
    const fz = gz - iz;
    const a = grid[iz * (segs + 1) + ix];
    const b = grid[iz * (segs + 1) + ix1];
    const c = grid[iz1 * (segs + 1) + ix];
    const e = grid[iz1 * (segs + 1) + ix1];
    return (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + e * fx) * fz;
  };

  // Warm Sahyadri architectural relief ramp (deep slate -> warm olive/umber -> sunlit ochre)
  const stops = sea
    ? [
        [0, [26, 62, 66]],
        [0.12, [96, 98, 80]],
        [0.45, [154, 134, 102]],
        [1, [202, 179, 138]],
      ]
    : [
        [0, [52, 54, 48]],
        [0.32, [92, 92, 70]],
        [0.62, [138, 122, 92]],
        [0.85, [179, 154, 114]],
        [1, [212, 187, 144]],
      ];

  const interval = range > 280 ? 25 : range > 90 ? 10 : 4;

  for (let py = 0; py < size; py++) {
    const v = py / (size - 1);
    for (let px = 0; px < size; px++) {
      const u = px / (size - 1);
      const ele = sample(u, v);
      const t = Math.min(1, Math.max(0, (ele - minEle) / range));

      // Interpolate hypsometric colour
      let r = 120,
        g = 110,
        b = 90;
      for (let i = 1; i < stops.length; i++) {
        const [t1, c1] = stops[i] as [number, number[]];
        const [t0, c0] = stops[i - 1] as [number, number[]];
        if (t <= t1) {
          const k = (t - t0) / Math.max(0.0001, t1 - t0);
          r = c0[0] + (c1[0] - c0[0]) * k;
          g = c0[1] + (c1[1] - c0[1]) * k;
          b = c0[2] + (c1[2] - c0[2]) * k;
          break;
        }
      }

      // Subtle topographic contour lines
      const mod = ((ele % interval) + interval) % interval;
      const onMajor = Math.abs(((ele % (interval * 2)) + interval * 2) % (interval * 2)) < interval * 0.08;
      const onMinor = mod < interval * 0.07;
      if (!sea || ele > 0.4) {
        if (onMajor) {
          r *= 0.72;
          g *= 0.7;
          b *= 0.65;
        } else if (onMinor) {
          r *= 0.87;
          g *= 0.86;
          b *= 0.82;
        }
      }

      const idx = (py * size + px) * 4;
      d[idx] = r;
      d[idx + 1] = g;
      d[idx + 2] = b;
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildSatelliteCropTexture(
  tileData: NonNullable<Awaited<ReturnType<typeof fetchStitchedTiles>>>,
  bbox: BBox,
): THREE.CanvasTexture {
  const n = Math.pow(2, tileData.zoom);
  const sx = (lonToMX(bbox.west) * n - tileData.x0) * TILE_SIZE;
  const sy = (latToMY(bbox.north) * n - tileData.y0) * TILE_SIZE;
  const sw = (lonToMX(bbox.east) * n - tileData.x0) * TILE_SIZE - sx;
  const sh = (latToMY(bbox.south) * n - tileData.y0) * TILE_SIZE - sy;

  const outSize = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = outSize;
  canvas.height = outSize;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(tileData.canvas, sx, sy, sw, sh, 0, 0, outSize, outSize);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function resolvePois(fort: Fort, layout: LayoutData): ResolvedPoi[] {
  const list: ResolvedPoi[] = [];
  for (const ft of layout.features) {
    if (ft.properties.kind !== "poi" || ft.geometry.type !== "Point") continue;
    const p = ft.properties;
    const note = landmarkNotes[p.id];
    if (note?.hidden) continue;
    const cat = catLabels[p.cat] ?? catLabels.site;
    const cleanNameEn = note?.name.en ?? p.name;
    const cleanNameMr = note?.name.mr ?? p.mr ?? p.name;
    const descEn =
      note?.note.en ??
      `Mapped ${cat.en.toLowerCase()} inside the real surveyed footprint of ${fort.name.en}.`;
    const descMr =
      note?.note.mr ??
      `${fort.name.mr} गडाच्या प्रत्यक्ष आराखड्यातील नोंदवलेले ${cat.mr}.`;

    list.push({
      id: p.id,
      coords: ft.geometry.coordinates,
      cat: p.cat,
      ele: p.ele,
      en: [cleanNameEn, descEn],
      mr: [cleanNameMr, descMr],
    });
  }

  // Sort historically interesting landmarks first (gates -> bastions -> memorials/temples -> water -> structures -> viewpoints -> rest)
  const rank: Record<string, number> = {
    gate: 0,
    memorial: 1,
    structure: 2,
    bastion: 3,
    temple: 4,
    water: 5,
    viewpoint: 6,
    cave: 7,
    monument: 8,
    site: 9,
    peak: 10,
  };
  list.sort((a, b) => (rank[a.cat] ?? 99) - (rank[b.cat] ?? 99));
  return list;
}

function subdivideLine(
  coords: [number, number][],
  maxStepM: number,
  cosLat: number,
): [number, number][] {
  if (coords.length < 2) return coords;
  const out: [number, number][] = [coords[0]];
  for (let i = 1; i < coords.length; i++) {
    const a = coords[i - 1];
    const b = coords[i];
    const dist = Math.hypot((b[0] - a[0]) * 111320 * cosLat, (b[1] - a[1]) * 110540);
    const steps = Math.max(1, Math.min(24, Math.ceil(dist / maxStepM)));
    for (let s = 1; s <= steps; s++) {
      const k = s / steps;
      out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
    }
  }
  return out;
}

function buildWallMeshes(
  lines: [number, number][][],
  toXZ: (c: [number, number]) => [number, number],
  sampleY: (x: number, z: number) => number,
  halfW: number,
  height: number,
  sink: number,
  cosLat: number,
) {
  const sideVerts: number[] = [];
  const capVerts: number[] = [];

  for (const raw of lines) {
    const pts = subdivideLine(raw, 22, cosLat).map(toXZ);
    for (let i = 1; i < pts.length; i++) {
      const [x0, z0] = pts[i - 1];
      const [x1, z1] = pts[i];
      const dx = x1 - x0;
      const dz = z1 - z0;
      const len = Math.hypot(dx, dz);
      if (len < 0.005) continue;
      const nx = (-dz / len) * halfW;
      const nz = (dx / len) * halfW;

      const y0 = sampleY(x0, z0);
      const y1 = sampleY(x1, z1);
      const b0 = y0 - sink;
      const b1 = y1 - sink;
      const t0 = y0 + height;
      const t1 = y1 + height;

      const aL = [x0 + nx, b0, z0 + nz];
      const aR = [x0 - nx, b0, z0 - nz];
      const bL = [x1 + nx, b1, z1 + nz];
      const bR = [x1 - nx, b1, z1 - nz];
      const taL = [x0 + nx, t0, z0 + nz];
      const taR = [x0 - nx, t0, z0 - nz];
      const tbL = [x1 + nx, t1, z1 + nz];
      const tbR = [x1 - nx, t1, z1 - nz];

      // Left face
      sideVerts.push(...aL, ...bL, ...tbL, ...aL, ...tbL, ...taL);
      // Right face
      sideVerts.push(...bR, ...aR, ...taR, ...bR, ...taR, ...tbR);
      // Top cap
      capVerts.push(...taL, ...tbL, ...tbR, ...taL, ...tbR, ...taR);
    }
  }

  const sideGeo = new THREE.BufferGeometry();
  sideGeo.setAttribute("position", new THREE.Float32BufferAttribute(sideVerts, 3));
  sideGeo.computeVertexNormals();

  const capGeo = new THREE.BufferGeometry();
  capGeo.setAttribute("position", new THREE.Float32BufferAttribute(capVerts, 3));
  capGeo.computeVertexNormals();

  return { sideGeo, capGeo };
}

function buildRibbonMesh(
  lines: [number, number][][],
  toXZ: (c: [number, number]) => [number, number],
  sampleY: (x: number, z: number) => number,
  halfW: number,
  lift: number,
  cosLat: number,
) {
  const verts: number[] = [];
  for (const raw of lines) {
    const pts = subdivideLine(raw, 28, cosLat).map(toXZ);
    for (let i = 1; i < pts.length; i++) {
      const [x0, z0] = pts[i - 1];
      const [x1, z1] = pts[i];
      const dx = x1 - x0;
      const dz = z1 - z0;
      const len = Math.hypot(dx, dz);
      if (len < 0.005) continue;
      const nx = (-dz / len) * halfW;
      const nz = (dx / len) * halfW;
      const y0 = sampleY(x0, z0) + lift;
      const y1 = sampleY(x1, z1) + lift;
      verts.push(
        x0 + nx, y0, z0 + nz,
        x1 + nx, y1, z1 + nz,
        x1 - nx, y1, z1 - nz,
        x0 + nx, y0, z0 + nz,
        x1 - nx, y1, z1 - nz,
        x0 - nx, y0, z0 - nz,
      );
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildPolygonMeshes(
  rings: [number, number][][],
  toXZ: (c: [number, number]) => [number, number],
  sampleY: (x: number, z: number) => number,
  height: number,
  sink: number,
) {
  const topVerts: number[] = [];
  const sideVerts: number[] = [];

  for (const ring of rings) {
    if (ring.length < 4) continue;
    const pts = ring.slice(0, -1).map(toXZ);
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [x, z] of pts) {
      const y = sampleY(x, z);
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const topY = height > 0 ? maxY + height : (minY + maxY) * 0.5 + 0.035;
    const botY = minY - sink;

    const contour = pts.map(([x, z]) => new THREE.Vector2(x, z));
    let tris: number[][] = [];
    try {
      tris = THREE.ShapeUtils.triangulateShape(contour, []);
    } catch {
      continue;
    }

    for (const [ia, ib, ic] of tris) {
      const a = pts[ia];
      const b = pts[ib];
      const c = pts[ic];
      topVerts.push(a[0], topY, a[1], b[0], topY, b[1], c[0], topY, c[1]);
    }

    if (height > 0) {
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        sideVerts.push(
          a[0], botY, a[1],
          b[0], botY, b[1],
          b[0], topY, b[1],
          a[0], botY, a[1],
          b[0], topY, b[1],
          a[0], topY, a[1],
        );
      }
    }
  }

  const topGeo = new THREE.BufferGeometry();
  topGeo.setAttribute("position", new THREE.Float32BufferAttribute(topVerts, 3));
  topGeo.computeVertexNormals();

  const sideGeo = new THREE.BufferGeometry();
  sideGeo.setAttribute("position", new THREE.Float32BufferAttribute(sideVerts, 3));
  sideGeo.computeVertexNormals();

  return { topGeo, sideGeo };
}

function buildFlag(scene: THREE.Scene, x: number, y: number, z: number) {
  const poleH = 1.05;
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.032, poleH, 8),
    new THREE.MeshStandardMaterial({ color: "#5a4630", roughness: 0.7 }),
  );
  pole.position.set(x, y + poleH / 2, z);
  scene.add(pole);

  const time = { value: 0 };
  const flagGeo = new THREE.PlaneGeometry(0.76, 0.32, 14, 4);
  flagGeo.translate(0.38, -0.16, 0);
  const flagMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { t: time },
    vertexShader: `uniform float t; varying vec2 v; void main(){v=uv;vec3 p=position;p.y*=1.-.82*uv.x;p.y+=.045*uv.x*sin(uv.x*5.-t*2.2);p.z+=.11*uv.x*sin(uv.x*9.-t*3.0+uv.y*.8);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec2 v;void main(){gl_FragColor=vec4(mix(vec3(.78,.16,.02),vec3(1.,.44,.04),v.y*.65+.25),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const flag = new THREE.Mesh(flagGeo, flagMat);
  flag.position.set(x, y + poleH, z);
  scene.add(flag);
  return time;
}

export default function Diorama(props: Props) {
  return <DioramaStudy key={props.fort.slug} {...props} />;
}

function DioramaStudy({ fort, lang, initialPoiId, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const pins = useRef<(HTMLButtonElement | null)[]>([]);
  const command = useRef<((action: { type: "reset" } | { type: "rot"; dir: number } | { type: "focus"; id: string }) => void) | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const terrainMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const texturesRef = useRef<{ satellite: THREE.CanvasTexture | null; relief: THREE.CanvasTexture | null }>({
    satellite: null,
    relief: null,
  });

  const [layout, setLayout] = useState<LayoutData | null>(null);
  const [selectedId, setSelectedId] = useState<string>(initialPoiId ?? "__overview");
  const [styleMode, setStyleMode] = useState<StyleMode>("satellite");
  const [hasSatellite, setHasSatellite] = useState(false);
  const [hasDem, setHasDem] = useState(true);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sound, setSound] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const title = useId();
  const t = ui[lang];
  const sea = fort.type === "sea";

  const pois = useMemo(() => (layout ? resolvePois(fort, layout) : []), [fort, layout]);

  const activePoiIndex = pois.findIndex((p) => p.id === selectedId);
  const activePoi = activePoiIndex >= 0 ? pois[activePoiIndex] : null;

  // Show Overview when no POI selected or fort has none
  const selectPoi = (id: string) => {
    setSelectedId(id);
    if (id !== "__overview") command.current?.({ type: "focus", id });
    else command.current?.({ type: "reset" });
  };

  useEffect(() => {
    const modal = dialog.current!;
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    modal.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      modal.close();
      document.body.style.overflow = prevOverflow;
      if (prevFocus instanceof HTMLElement && prevFocus.isConnected) {
        prevFocus.focus({ preventScroll: true });
      }
    };
  }, []);

  useEffect(
    () => () => {
      const ctx = audio.current;
      audio.current = null;
      if (ctx) void ctx.close().catch(() => {});
    },
    [],
  );

  // Swap terrain surface texture instantly when toggling Satellite / Relief model
  useEffect(() => {
    const mat = terrainMatRef.current;
    if (!mat) return;
    const target =
      styleMode === "satellite" && texturesRef.current.satellite
        ? texturesRef.current.satellite
        : texturesRef.current.relief;
    if (target) {
      mat.map = target;
      mat.needsUpdate = true;
    }
  }, [styleMode, hasSatellite]);

  useEffect(() => {
    const abort = new AbortController();
    const node = host.current!;
    let renderer: THREE.WebGLRenderer | undefined;
    let controls: OrbitControls | undefined;
    let observer: ResizeObserver | undefined;
    let frame = 0;
    let live = true;
    const scene = new THREE.Scene();

    const onContextLost = (e: Event) => {
      e.preventDefault();
      live = false;
      cancelAnimationFrame(frame);
      setReady(false);
    };

    async function init() {
      setLoading(true);
      setReady(false);

      // 1. Fetch real surveyed OSM fort layout
      let data: LayoutData;
      try {
        const res = await fetch(`/layouts/${fort.slug}.json`, { signal: abort.signal });
        if (!res.ok) throw new Error("Layout missing");
        data = (await res.json()) as LayoutData;
      } catch {
        data = {
          slug: fort.slug,
          center: fort.coords,
          stats: { wall: 0, hectares: 0 },
          type: "FeatureCollection",
          features: [],
        };
      }
      if (abort.signal.aborted) return;
      setLayout(data);

      const bbox = computeBBox(fort, data);
      const maxSpanM = Math.max(bbox.spanXM, bbox.spanYM);
      const cosLat = Math.cos((fort.coords[1] * Math.PI) / 180);
      const resolvedPois = resolvePois(fort, data);

      const worldW = bbox.spanXM / bbox.metersPerUnit;
      const worldD = bbox.spanYM / bbox.metersPerUnit;

      const mX0 = lonToMX(bbox.west);
      const mX1 = lonToMX(bbox.east);
      const mY0 = latToMY(bbox.north);
      const mY1 = latToMY(bbox.south);

      const toXZ = ([lon, lat]: [number, number]): [number, number] => {
        const u = (lonToMX(lon) - mX0) / (mX1 - mX0);
        const v = (latToMY(lat) - mY0) / (mY1 - mY0);
        return [(u - 0.5) * worldW, (v - 0.5) * worldD];
      };

      const isMobile = window.innerWidth < 700;
      const segs = isMobile ? 64 : 96;

      // 2. Fetch real AWS Terrarium DEM + Esri World Imagery tiles in parallel
      const demZoom = chooseZoom(maxSpanM, fort.coords[1], 3, sea ? 14 : 14);
      const satZoom = chooseZoom(maxSpanM, fort.coords[1], 4, sea ? 17 : 16);

      const [demTiles, satTiles] = await Promise.all([
        fetchStitchedTiles(
          bbox,
          demZoom,
          (z, x, y) => `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`,
          abort.signal,
        ),
        fetchStitchedTiles(
          bbox,
          satZoom,
          (z, x, y) =>
            `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`,
          abort.signal,
        ),
      ]);
      if (abort.signal.aborted) return;

      // 3. Build elevation grid (metres)
      const grid = new Float32Array((segs + 1) * (segs + 1));
      let minEle = Infinity;
      let maxEle = -Infinity;

      if (demTiles) {
        const n = Math.pow(2, demTiles.zoom);
        const pixels = demTiles.ctx.getImageData(0, 0, demTiles.canvas.width, demTiles.canvas.height).data;
        const tw = demTiles.canvas.width;
        const th = demTiles.canvas.height;

        const readEle = (px: number, py: number) => {
          const cx = Math.min(tw - 1, Math.max(0, px));
          const cy = Math.min(th - 1, Math.max(0, py));
          const i = (cy * tw + cx) * 4;
          return pixels[i] * 256 + pixels[i + 1] + pixels[i + 2] / 256 - 32768;
        };

        for (let gz = 0; gz <= segs; gz++) {
          const v = gz / segs;
          const my = mY0 + (mY1 - mY0) * v;
          const fy = (my * n - demTiles.y0) * TILE_SIZE;
          const y0 = Math.floor(fy);
          const wy = fy - y0;

          for (let gx = 0; gx <= segs; gx++) {
            const u = gx / segs;
            const mx = mX0 + (mX1 - mX0) * u;
            const fx = (mx * n - demTiles.x0) * TILE_SIZE;
            const x0 = Math.floor(fx);
            const wx = fx - x0;

            const e00 = readEle(x0, y0);
            const e10 = readEle(x0 + 1, y0);
            const e01 = readEle(x0, y0 + 1);
            const e11 = readEle(x0 + 1, y0 + 1);
            let ele = (e00 * (1 - wx) + e10 * wx) * (1 - wy) + (e01 * (1 - wx) + e11 * wx) * wy;
            if (sea) ele = Math.max(-3.5, ele);
            grid[gz * (segs + 1) + gx] = ele;
            if (ele < minEle) minEle = ele;
            if (ele > maxEle) maxEle = ele;
          }
        }
        setHasDem(true);
      } else {
        minEle = 0;
        maxEle = sea ? 4 : 10;
        setHasDem(false);
      }

      const exag = sea ? 1.55 : fort.type === "hill" ? 1.25 : 1.0;
      const baseEle = sea ? 0 : minEle;
      const eleToY = (ele: number) => ((ele - baseEle) / bbox.metersPerUnit) * exag;

      const sampleY = (x: number, z: number) => {
        const u = Math.min(1, Math.max(0, x / worldW + 0.5));
        const v = Math.min(1, Math.max(0, z / worldD + 0.5));
        const gx = u * segs;
        const gz = v * segs;
        const ix = Math.min(segs - 1, Math.floor(gx));
        const iz = Math.min(segs - 1, Math.floor(gz));
        const fx = gx - ix;
        const fz = gz - iz;
        const a = grid[iz * (segs + 1) + ix];
        const b = grid[iz * (segs + 1) + ix + 1];
        const c = grid[(iz + 1) * (segs + 1) + ix];
        const e = grid[(iz + 1) * (segs + 1) + ix + 1];
        const ele = (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + e * fx) * fz;
        return eleToY(ele);
      };

      // 4. Set up Three.js WebGL renderer & lighting
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      const gl = renderer;
      gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      gl.setClearColor(0, 0);
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = 1.06;
      node.innerHTML = "";
      node.appendChild(gl.domElement);
      gl.domElement.setAttribute("aria-hidden", "true");
      gl.domElement.addEventListener("webglcontextlost", onContextLost);

      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 180);
      const orbit = new OrbitControls(camera, gl.domElement);
      controls = orbit;
      orbit.enablePan = true;
      orbit.enableDamping = true;
      orbit.dampingFactor = 0.09;
      orbit.minDistance = 4.5;
      orbit.maxDistance = 44;
      orbit.maxPolarAngle = Math.PI * 0.47;
      orbit.minPolarAngle = 0.12;

      scene.add(new THREE.HemisphereLight(0xffe9c6, 0x3b352c, 1.35));
      const sun = new THREE.DirectionalLight(0xffdca0, 2.35);
      sun.position.set(-12, 18, 11);
      scene.add(sun);
      const rim = new THREE.DirectionalLight(0x7d9ab0, 0.65);
      rim.position.set(14, 7, -12);
      scene.add(rim);

      // 5. Terrain surface mesh
      const terrainGeo = new THREE.PlaneGeometry(worldW, worldD, segs, segs);
      terrainGeo.rotateX(-Math.PI / 2);
      const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
      for (let gz = 0; gz <= segs; gz++) {
        for (let gx = 0; gx <= segs; gx++) {
          const i = gz * (segs + 1) + gx;
          posAttr.setY(i, eleToY(grid[i]));
        }
      }
      terrainGeo.computeVertexNormals();

      const reliefTex = buildReliefTexture(grid, segs, minEle, maxEle, sea);
      const satTex = satTiles ? buildSatelliteCropTexture(satTiles, bbox) : null;
      texturesRef.current = { satellite: satTex, relief: reliefTex };
      setHasSatellite(!!satTex);
      if (!satTex) setStyleMode("relief");

      const terrainMat = new THREE.MeshStandardMaterial({
        map: satTex ?? reliefTex,
        roughness: 0.94,
        metalness: 0.02,
      });
      terrainMatRef.current = terrainMat;
      scene.add(new THREE.Mesh(terrainGeo, terrainMat));

      // 6. Solid royal basalt cutaway skirt + pedestal bottom
      const baseY = sea ? -0.95 : -0.85;
      const skirtVerts: number[] = [];
      const pushEdge = (x0: number, z0: number, x1: number, z1: number) => {
        const y0 = sampleY(x0, z0);
        const y1 = sampleY(x1, z1);
        skirtVerts.push(
          x0, baseY, z0,
          x1, baseY, z1,
          x1, y1, z1,
          x0, baseY, z0,
          x1, y1, z1,
          x0, y0, z0,
        );
      };
      const hw = worldW / 2;
      const hd = worldD / 2;
      for (let i = 0; i < segs; i++) {
        const t0 = -0.5 + i / segs;
        const t1 = -0.5 + (i + 1) / segs;
        // Front (south)
        pushEdge(t0 * worldW, hd, t1 * worldW, hd);
        // Back (north)
        pushEdge(t1 * worldW, -hd, t0 * worldW, -hd);
        // Right (east)
        pushEdge(hw, t1 * worldD, hw, t0 * worldD);
        // Left (west)
        pushEdge(-hw, t0 * worldD, -hw, t1 * worldD);
      }
      const skirtGeo = new THREE.BufferGeometry();
      skirtGeo.setAttribute("position", new THREE.Float32BufferAttribute(skirtVerts, 3));
      skirtGeo.computeVertexNormals();
      scene.add(
        new THREE.Mesh(
          skirtGeo,
          new THREE.MeshStandardMaterial({ color: "#1d1813", roughness: 0.95, side: THREE.DoubleSide }),
        ),
      );
      const bottom = new THREE.Mesh(
        new THREE.PlaneGeometry(worldW, worldD),
        new THREE.MeshStandardMaterial({ color: "#120f0b", roughness: 1, side: THREE.DoubleSide }),
      );
      bottom.rotation.x = Math.PI / 2;
      bottom.position.y = baseY;
      scene.add(bottom);

      // Subtle brass base rim framing the museum diorama block
      const rimPts = [
        new THREE.Vector3(-hw, baseY, -hd),
        new THREE.Vector3(hw, baseY, -hd),
        new THREE.Vector3(hw, baseY, hd),
        new THREE.Vector3(-hw, baseY, hd),
        new THREE.Vector3(-hw, baseY, -hd),
      ];
      scene.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(rimPts),
          new THREE.LineBasicMaterial({ color: "#d4a952", transparent: true, opacity: 0.45 }),
        ),
      );

      // 7. Animated Arabian Sea plane for sea forts
      let timeUniform: { value: number } | null = null;
      if (sea) {
        timeUniform = { value: 0 };
        const seaGeo = new THREE.PlaneGeometry(worldW, worldD, 48, 48);
        seaGeo.rotateX(-Math.PI / 2);
        const seaMat = new THREE.ShaderMaterial({
          transparent: true,
          uniforms: { t: timeUniform },
          vertexShader: `uniform float t; varying vec2 vUv; void main(){vUv=uv;vec3 p=position;p.y+=.022*sin(p.x*3.2+t*1.1)+.016*cos(p.z*4.1-t*.85);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
          fragmentShader: `uniform float t; varying vec2 vUv; void main(){
            float wave = .5 + .5 * sin(vUv.y * 36. + t * 1.4 + sin(vUv.x * 18. - t * .5));
            vec3 deep = vec3(.03, .22, .26);
            vec3 shallow = vec3(.08, .38, .40);
            vec3 col = mix(deep, shallow, wave * .45 + .25);
            gl_FragColor = vec4(col, .82);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
        });
        const seaMesh = new THREE.Mesh(seaGeo, seaMat);
        seaMesh.position.y = 0.025;
        scene.add(seaMesh);
      }

      // 8. Real OpenStreetMap extruded fort features
      const wallLines: [number, number][][] = [];
      const trailLines: [number, number][][] = [];
      const stepLines: [number, number][][] = [];
      const waterRings: [number, number][][] = [];
      const buildingRings: [number, number][][] = [];

      for (const ft of data.features) {
        if (ft.geometry.type === "LineString") {
          if (ft.properties.kind === "wall") wallLines.push(ft.geometry.coordinates);
          else if (ft.properties.kind === "steps") stepLines.push(ft.geometry.coordinates);
          else trailLines.push(ft.geometry.coordinates);
        } else if (ft.geometry.type === "Polygon") {
          if (ft.properties.kind === "water") waterRings.push(ft.geometry.coordinates[0]);
          else buildingRings.push(ft.geometry.coordinates[0]);
        }
      }

      // Clamp extruded heights cleanly to real-world proportions
      const wallH = Math.max(0.11, Math.min(0.28, 12 / bbox.metersPerUnit));
      const wallHalfW = Math.max(0.032, Math.min(0.068, 4 / bbox.metersPerUnit));
      if (wallLines.length) {
        const { sideGeo, capGeo } = buildWallMeshes(
          wallLines,
          toXZ,
          sampleY,
          wallHalfW,
          wallH,
          0.12,
          cosLat,
        );
        scene.add(
          new THREE.Mesh(
            sideGeo,
            new THREE.MeshStandardMaterial({
              color: sea ? "#b39672" : "#9c876e",
              roughness: 0.9,
              side: THREE.DoubleSide,
            }),
          ),
        );
        scene.add(
          new THREE.Mesh(
            capGeo,
            new THREE.MeshStandardMaterial({
              color: "#ecd6ad",
              roughness: 0.85,
              side: THREE.DoubleSide,
            }),
          ),
        );
      }

      const bldgH = Math.max(0.09, Math.min(0.22, 9 / bbox.metersPerUnit));
      if (buildingRings.length) {
        const { topGeo, sideGeo } = buildPolygonMeshes(buildingRings, toXZ, sampleY, bldgH, 0.14);
        scene.add(
          new THREE.Mesh(
            sideGeo,
            new THREE.MeshStandardMaterial({
              color: "#b79973",
              roughness: 0.88,
              side: THREE.DoubleSide,
            }),
          ),
        );
        scene.add(
          new THREE.Mesh(
            topGeo,
            new THREE.MeshStandardMaterial({
              color: "#d9bb8d",
              roughness: 0.82,
              side: THREE.DoubleSide,
            }),
          ),
        );
      }

      if (waterRings.length) {
        const { topGeo } = buildPolygonMeshes(waterRings, toXZ, sampleY, 0, 0);
        scene.add(
          new THREE.Mesh(
            topGeo,
            new THREE.MeshStandardMaterial({
              color: "#227a84",
              roughness: 0.25,
              metalness: 0.2,
              side: THREE.DoubleSide,
            }),
          ),
        );
      }

      if (trailLines.length) {
        const geo = buildRibbonMesh(trailLines, toXZ, sampleY, 0.022, 0.032, cosLat);
        scene.add(
          new THREE.Mesh(
            geo,
            new THREE.MeshBasicMaterial({
              color: "#f2dec0",
              transparent: true,
              opacity: 0.55,
              side: THREE.DoubleSide,
            }),
          ),
        );
      }

      if (stepLines.length) {
        const geo = buildRibbonMesh(stepLines, toXZ, sampleY, 0.032, 0.04, cosLat);
        scene.add(
          new THREE.Mesh(
            geo,
            new THREE.MeshBasicMaterial({
              color: "#f5a647",
              transparent: true,
              opacity: 0.9,
              side: THREE.DoubleSide,
            }),
          ),
        );
      }

      // Compute real 3D world positions of every POI
      const poiPositions = new Map<string, THREE.Vector3>();
      let flagAnchor = new THREE.Vector3(0, sampleY(0, 0), 0);
      for (const poi of resolvedPois) {
        const [px, pz] = toXZ(poi.coords);
        const py = sampleY(px, pz) + (poi.cat === "gate" || poi.cat === "bastion" ? wallH : 0.08);
        poiPositions.set(poi.id, new THREE.Vector3(px, py, pz));
      }
      // Place Bhagwa flag at center peak (or first landmark slightly offset)
      const [fcx, fcz] = toXZ(fort.coords);
      flagAnchor = new THREE.Vector3(fcx, sampleY(fcx, fcz), fcz);
      const flagTime = buildFlag(scene, flagAnchor.x, flagAnchor.y, flagAnchor.z);

      // Highlight ring on active POI ground spot
      const ringMesh = new THREE.Mesh(
        new THREE.RingGeometry(0.18, 0.28, 28),
        new THREE.MeshBasicMaterial({
          color: "#f26b1d",
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.92,
        }),
      );
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.visible = false;
      scene.add(ringMesh);

      // Smooth camera tween target
      const homeTarget = new THREE.Vector3(0, Math.max(0.2, sampleY(0, 0) * 0.45), 0);
      let tween: { target: THREE.Vector3; camPos: THREE.Vector3; active: boolean } = {
        target: homeTarget.clone(),
        camPos: new THREE.Vector3(),
        active: false,
      };
      const cancelTween = () => {
        tween.active = false;
      };
      orbit.addEventListener("start", cancelTween);

      const getHomeOffset = () => {
        const dist = 16.5 * Math.max(1, 0.98 / camera.aspect);
        return new THREE.Vector3(0.45, 0.68, 0.92).normalize().multiplyScalar(dist);
      };

      const goHome = (instant = false) => {
        const pos = homeTarget.clone().add(getHomeOffset());
        if (instant) {
          orbit.target.copy(homeTarget);
          camera.position.copy(pos);
          orbit.update();
          tween.active = false;
        } else {
          tween = { target: homeTarget.clone(), camPos: pos, active: true };
        }
        ringMesh.visible = false;
      };

      const focusPoi = (id: string) => {
        const p = poiPositions.get(id);
        if (!p) return;
        ringMesh.position.set(p.x, p.y + 0.04, p.z);
        ringMesh.visible = true;
        const dir = camera.position.clone().sub(orbit.target);
        if (dir.lengthSq() < 0.01) dir.set(0.45, 0.68, 0.92);
        dir.normalize().multiplyScalar(Math.min(11.5, Math.max(6.8, dir.length() * 0.72)));
        tween = {
          target: p.clone(),
          camPos: p.clone().add(dir),
          active: true,
        };
      };

      command.current = (action) => {
        if (action.type === "reset") goHome(false);
        else if (action.type === "focus") focusPoi(action.id);
        else {
          tween.active = false;
          camera.position
            .sub(orbit.target)
            .applyAxisAngle(new THREE.Vector3(0, 1, 0), action.dir * 0.4)
            .add(orbit.target);
          orbit.update();
        }
      };

      let initialized = false;
      const resize = () => {
        const w = Math.max(1, node.clientWidth);
        const h = Math.max(1, node.clientHeight);
        gl.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        if (!initialized) goHome(true);
      };
      resize();
      goHome(true);
      initialized = true;
      if (initialPoiId) focusPoi(initialPoiId);

      observer = new ResizeObserver(resize);
      observer.observe(node);

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
      const projected = new THREE.Vector3();
      const spots = resolvedPois.map((p) => poiPositions.get(p.id)!);

      let last = -Infinity;
      let first = true;
      const draw = (ms: number) => {
        if (!live) return;
        if (!document.hidden && ms - last >= 1000 / 40) {
          last = ms;
          const sec = reduce.matches ? 0 : ms * 0.001;
          flagTime.value = sec;
          if (timeUniform) timeUniform.value = sec;

          if (tween.active) {
            orbit.target.lerp(tween.target, 0.11);
            camera.position.lerp(tween.camPos, 0.11);
            if (
              orbit.target.distanceTo(tween.target) < 0.03 &&
              camera.position.distanceTo(tween.camPos) < 0.05
            ) {
              tween.active = false;
            }
          }

          if (ringMesh.visible) {
            const s = 1 + 0.18 * Math.sin(sec * 3.5);
            ringMesh.scale.set(s, s, 1);
          }

          orbit.update();
          gl.render(scene, camera);

          spots.forEach((p, i) => {
            const el = pins.current[i];
            if (!el) return;
            projected.copy(p).project(camera);
            el.style.left = `${50 + 50 * projected.x}%`;
            el.style.top = `${50 - 50 * projected.y}%`;
            el.style.visibility =
              projected.z < 1 && Math.abs(projected.x) < 0.96 && Math.abs(projected.y) < 0.96
                ? "visible"
                : "hidden";
          });

          if (first) {
            first = false;
            setReady(true);
            setLoading(false);
          }
        }
        frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    }

    void init();

    return () => {
      live = false;
      abort.abort();
      cancelAnimationFrame(frame);
      observer?.disconnect();
      controls?.dispose();
      command.current = null;
      terrainMatRef.current = null;
      texturesRef.current.satellite?.dispose();
      texturesRef.current.relief?.dispose();
      texturesRef.current = { satellite: null, relief: null };

      const geos = new Set<THREE.BufferGeometry>();
      const mats = new Set<THREE.Material>();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
          geos.add(obj.geometry);
          (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) =>
            mats.add(m),
          );
        }
      });
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      if (renderer) {
        renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fort.slug]);

  const toggleAudio = async () => {
    if (audio.current) {
      const ctx = audio.current;
      audio.current = null;
      setSound(false);
      await ctx.close().catch(() => {});
      return;
    }
    let ctx: AudioContext | undefined;
    try {
      ctx = new AudioContext();
      audio.current = ctx;
      const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const volume = ctx.createGain();
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      src.buffer = buf;
      src.loop = true;
      filter.type = "lowpass";
      filter.frequency.value = sea ? 650 : 380;
      volume.gain.value = 0.07;
      depth.gain.value = 0.03;
      lfo.frequency.value = sea ? 0.12 : 0.075;
      lfo.connect(depth).connect(volume.gain);
      src.connect(filter).connect(volume).connect(ctx.destination);
      src.start();
      lfo.start();
      await ctx.resume();
      if (audio.current === ctx) {
        setAudioError(false);
        setSound(true);
      }
    } catch {
      if (audio.current === ctx || !ctx) {
        audio.current = null;
        setAudioError(true);
        setSound(false);
      }
      if (ctx && ctx.state !== "closed") void ctx.close().catch(() => {});
    }
  };

  const stepLandmark = (dir: number) => {
    if (!pois.length) return;
    if (activePoiIndex < 0) {
      selectPoi(dir > 0 ? pois[0].id : pois[pois.length - 1].id);
      return;
    }
    const nextIdx = (activePoiIndex + dir + pois.length) % pois.length;
    selectPoi(pois[nextIdx].id);
  };

  const wallKm =
    layout && layout.stats.wall > 0
      ? layout.stats.wall >= 1000
        ? `${(layout.stats.wall / 1000).toFixed(1)} km`
        : `${layout.stats.wall} m`
      : null;

  const activeCat = activePoi ? catLabels[activePoi.cat] ?? catLabels.site : catLabels.overview;

  return (
    <dialog
      ref={dialog}
      aria-labelledby={title}
      className={css.dialog}
      lang={lang}
      onKeyDown={(e) => {
        if (e.key === "Escape") e.stopPropagation();
      }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <div>
        <header className={css.header}>
          <div className={css.headerText}>
            <div className={css.kicker}>
              <span>{t.study}</span>
              <span>·</span>
              <span>{fort.district[lang]}</span>
            </div>
            <div className={css.titleRow}>
              <h2 id={title}>{fort.name[lang]}</h2>
              <div className={css.stats}>
                {fort.elevation !== null && <span>{fort.elevation} m</span>}
                {wallKm && (
                  <span>
                    {wallKm} {t.ramparts}
                  </span>
                )}
                {layout && layout.stats.hectares > 0 && (
                  <span>
                    {layout.stats.hectares} ha {t.area}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={css.close}
            aria-label={t.close}
            autoFocus
          >
            ×
          </button>
        </header>

        <div className={css.stage}>
          <div className={css.canvas} ref={host} />

          {loading && (
            <div className={css.loading} role="status">
              <div className={css.loadingBox}>
                <div className={css.spinner} />
                <span>{t.loading}</span>
              </div>
            </div>
          )}

          {ready && (
            <>
              <div className={css.styleToggle} role="group">
                {hasSatellite && (
                  <button
                    type="button"
                    aria-pressed={styleMode === "satellite"}
                    onClick={() => setStyleMode("satellite")}
                  >
                    {t.satellite}
                  </button>
                )}
                <button
                  type="button"
                  aria-pressed={styleMode === "relief" || !hasSatellite}
                  onClick={() => setStyleMode("relief")}
                >
                  {t.relief}
                </button>
              </div>

              <div className={css.legend} aria-hidden="true">
                <span>
                  <i style={{ background: "#ecd6ad" }} />
                  {t.walls}
                </span>
                <span>
                  <i style={{ background: "#227a84" }} />
                  {t.water}
                </span>
                <span>
                  <i style={{ background: "#d9bb8d" }} />
                  {t.buildings}
                </span>
                <span>
                  <i style={{ background: "#f5a647" }} />
                  {t.trails}
                </span>
              </div>
            </>
          )}

          {ready &&
            pois.map((p, i) => (
              <button
                type="button"
                key={p.id}
                ref={(el) => {
                  pins.current[i] = el;
                }}
                className={css.pin}
                title={p[lang][0]}
                aria-label={p[lang][0]}
                aria-pressed={p.id === selectedId}
                onClick={() => selectPoi(p.id)}
              >
                {i + 1}
              </button>
            ))}

          {ready && (
            <div className={css.tools}>
              <button
                type="button"
                aria-label={t.left}
                title={t.left}
                onClick={() => command.current?.({ type: "rot", dir: -1 })}
              >
                ↶
              </button>
              <button
                type="button"
                aria-label={t.reset}
                title={t.reset}
                onClick={() => selectPoi("__overview")}
              >
                ⌂
              </button>
              <button
                type="button"
                aria-label={t.right}
                title={t.right}
                onClick={() => command.current?.({ type: "rot", dir: 1 })}
              >
                ↷
              </button>
            </div>
          )}
        </div>

        <div className={css.meta}>
          <span>{hasDem ? t.drag : t.fallbackNote}</span>
          <div className={css.metaActions}>
            <button type="button" aria-pressed={sound} onClick={toggleAudio}>
              <span aria-hidden="true">{sound ? "◉" : "○"}</span>{" "}
              {audioError ? t.noSound : t.sound}
            </button>
          </div>
        </div>

        <section className={css.notes} aria-label={t.landmarks}>
          <div className={css.chipsHead}>
            <span className={css.chipsLabel}>
              {t.landmarks} {pois.length > 0 ? `(${pois.length})` : ""}
            </span>
            {pois.length > 0 && (
              <div className={css.navBtns}>
                <button type="button" onClick={() => stepLandmark(-1)}>
                  ← {t.prev}
                </button>
                <button type="button" onClick={() => stepLandmark(1)}>
                  {t.next} →
                </button>
              </div>
            )}
          </div>

          <div className={css.chips}>
            <button
              type="button"
              aria-pressed={selectedId === "__overview"}
              onClick={() => selectPoi("__overview")}
            >
              {t.overview}
            </button>
            {pois.map((p, i) => (
              <button
                type="button"
                key={p.id}
                aria-pressed={p.id === selectedId}
                onClick={() => selectPoi(p.id)}
              >
                <b>{String(i + 1).padStart(2, "0")}</b> {p[lang][0]}
              </button>
            ))}
          </div>

          <div className={css.detailCard} aria-live="polite" aria-atomic="true">
            <div className={css.detailHead}>
              <h3>{activePoi ? activePoi[lang][0] : fort.name[lang]}</h3>
              <span className={css.catBadge}>{activeCat[lang]}</span>
              {activePoi?.ele && (
                <span className={css.catBadge}>{Math.round(activePoi.ele)} m</span>
              )}
            </div>
            <p>{activePoi ? activePoi[lang][1] : fort.architecture[lang]}</p>
          </div>

          <small className={css.attribution}>
            {t.creditPrefix}{" "}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
              © OpenStreetMap
            </a>{" "}
            (ODbL) ·{" "}
            <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">
              AWS Terrain Tiles
            </a>{" "}
            {hasSatellite && "· Imagery © Esri, Maxar, Earthstar Geographics"}
          </small>
        </section>
      </div>
    </dialog>
  );
}
