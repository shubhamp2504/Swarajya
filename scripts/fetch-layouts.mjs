// Builds public/layouts/<slug>.json from OpenStreetMap (ODbL, © OpenStreetMap contributors).
// Usage: node scripts/fetch-layouts.mjs [slug ...]
import { mkdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const src = await readFile(new URL("src/data/forts.ts", root), "utf8");
const forts = [
  ...src.matchAll(
    /slug: "([a-z-]+)",[\s\S]*?type: "(hill|sea|land)",\s*coords: \[([\d.]+), ([\d.]+)\]/g,
  ),
].map(([, slug, type, lon, lat]) => ({ slug, type, lon: +lon, lat: +lat }));

const only = process.argv.slice(2);
const radius = { hill: 1900, sea: 650, land: 900 };
const endpoint = "https://overpass-api.de/api/interpreter";

const skip =
  /^(shop|office|craft|power|landuse|boundary|route|place|public_transport|railway|telecom|advertising)$/;
const noise =
  /^(restaurant|cafe|fast_food|toilets|atm|bank|fuel|school|college|hospital|clinic|pharmacy|bus_station|post_office|police|townhall)$/;

const junk =
  /hotel|resort|parking|guest ?house|sansthan|valley view|carebian|centre place|annaprurna|mtdc|^park of|homestay|lodge|canteen|stall|restaurant/i;

function category(t) {
  const n = `${t.name ?? ""} ${t["name:en"] ?? ""}`.toLowerCase();
  if (t.barrier === "gate" || /darwaja|darwaza|dwar|gate|दरवाजा/.test(n))
    return "gate";
  if (/buruj|bastion|बुरुज/.test(n) || t.defensive === "bastion")
    return "bastion";
  if (/samadhi|tomb|समाधी|memorial|smarak/.test(n) || t.historic === "tomb")
    return "memorial";
  if (
    t.amenity === "place_of_worship" ||
    /mandir|temple|mosque|masjid|dargah|मंदिर/.test(n)
  )
    return "temple";
  if (
    t.natural === "water" ||
    t.water ||
    /talav|talao|tank|lake|taak|tanka|cistern|well|vihir|तलाव|टाके/.test(n)
  )
    return "water";
  if (/tok|point|machi|kada|viewpoint|सुळका/.test(n) || t.tourism === "viewpoint")
    return "viewpoint";
  if (/cave|guha|leni|lena|गुहा/.test(n) || t.natural === "cave_entrance")
    return "cave";
  if (
    /palace|mahal|wada|wade|darbar|sadar|khana|kothi|peth|market|bazar|residence|sinhasan|throne/.test(
      n,
    ) ||
    t.building ||
    t.historic === "ruins"
  )
    return "structure";
  if (t.natural === "peak") return "peak";
  if (t.tourism === "artwork" || t.historic === "monument") return "monument";
  return "site";
}

const round = (c) => [Math.round(c.lon * 1e5) / 1e5, Math.round(c.lat * 1e5) / 1e5];
const distance = (a, b) => {
  const k = Math.cos((b[1] * Math.PI) / 180) * 111320;
  return Math.hypot((a[0] - b[0]) * k, (a[1] - b[1]) * 110540);
};
function lengthOf(line) {
  let s = 0;
  for (let i = 1; i < line.length; i++) s += distance(line[i - 1], line[i]);
  return s;
}
function areaOf(ring) {
  const k = Math.cos((ring[0][1] * Math.PI) / 180) * 111320;
  let s = 0;
  for (let i = 1; i < ring.length; i++)
    s +=
      ring[i - 1][0] * k * ring[i][1] * 110540 -
      ring[i][0] * k * ring[i - 1][1] * 110540;
  return Math.abs(s / 2);
}
function inside(p, ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i],
      [xj, yj] = ring[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi)
      hit = !hit;
  }
  return hit;
}

async function overpass(q) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const r = await fetch(endpoint, {
      method: "POST",
      headers: {
        "User-Agent": "Swarajya3D/1.0 (educational fort atlas)",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "data=" + encodeURIComponent(q),
    });
    if (r.ok) return r.json();
    await new Promise((s) => setTimeout(s, 4000 * (attempt + 1)));
  }
  throw new Error("Overpass failed");
}

await mkdir(new URL("public/layouts/", root), { recursive: true });
const summary = [];
for (const f of forts) {
  if (only.length && !only.includes(f.slug)) continue;
  const R = radius[f.type];
  const at = `(around:${R},${f.lat},${f.lon})`;
  const q = `[out:json][timeout:120];
(
  nwr${at}[name];
  way${at}[barrier~"^(city_wall|wall|retaining_wall)$"];
  way${at}[historic~"^(fort|castle|citywalls|ruins|building|archaeological_site|tomb|monument)$"];
  relation${at}[historic~"^(fort|castle)$"];
  way${at}[natural=water];
  way${at}[building];
  way${at}[highway~"^(path|footway|steps|track)$"];
);
out geom;`;
  const data = await overpass(q);
  const centre = [f.lon, f.lat];

  const ways = new Map();
  for (const e of data.elements)
    if (e.type === "way" && e.geometry) ways.set(e.id, e.geometry.map(round));

  const outlines = [];
  for (const e of data.elements) {
    const t = e.tags ?? {};
    const isFort =
      t.historic === "fort" ||
      t.historic === "castle" ||
      t.barrier === "city_wall" ||
      t.historic === "citywalls";
    if (!isFort) continue;
    if (e.type === "way" && e.geometry) outlines.push(e.geometry.map(round));
    if (e.type === "relation" && e.members)
      for (const m of e.members)
        if (m.type === "way" && m.geometry && m.role !== "inner")
          outlines.push(m.geometry.map(round));
  }
  const rings = outlines.filter(
    (l) => l.length > 3 && distance(l[0], l[l.length - 1]) < 5,
  );
  const near = (p, pad) =>
    rings.some((r) => inside(p, r)) ||
    rings.some((r) => r.some((q) => distance(p, q) < pad)) ||
    distance(p, centre) < (rings.length ? 160 : f.type === "hill" ? 900 : 450);

  const features = [];
  const seen = new Set();
  const add = (g, props) => features.push({ type: "Feature", geometry: g, properties: props });

  for (const line of outlines)
    add({ type: "LineString", coordinates: line }, { kind: "wall" });

  for (const e of data.elements) {
    const t = e.tags ?? {};
    if (Object.keys(t).some((k) => skip.test(k))) continue;
    if (noise.test(t.amenity ?? "")) continue;
    const g = e.type === "way" ? ways.get(e.id) : null;
    const closed = g && g.length > 3 && distance(g[0], g[g.length - 1]) < 1;
    const isFortShape =
      t.historic === "fort" || t.historic === "castle" || t.barrier === "city_wall";

    if (e.type === "way" && g && !isFortShape) {
      if (/^(wall|retaining_wall)$/.test(t.barrier ?? "")) {
        if (near(g[0], 80)) add({ type: "LineString", coordinates: g }, { kind: "wall" });
      } else if (t.highway) {
        const kept = g.filter((p) => distance(p, centre) < R);
        if (kept.length > 1)
          add(
            { type: "LineString", coordinates: kept },
            { kind: t.highway === "steps" ? "steps" : "trail" },
          );
      } else if (closed && (t.natural === "water" || t.historic || t.ruins || (t.building && t.name))) {
        if (t.name && junk.test(t.name)) continue;
        const mid = g.reduce((a, p) => [a[0] + p[0] / g.length, a[1] + p[1] / g.length], [0, 0]);
        if (!near(mid, 60)) continue;
        add(
          { type: "Polygon", coordinates: [g] },
          {
            kind: t.natural === "water" ? "water" : "building",
            ...(t.name ? { name: t.name } : {}),
          },
        );
      }
    }

    if (!t.name || t.highway || isFortShape) continue;
    if (junk.test(t.name) || /^(hotel|guest_house|hostel|motel|camp_site)$/.test(t.tourism ?? "") || t.amenity === "parking") continue;
    const c = e.type === "node" ? round(e) : e.center ? round(e.center) : g ? g[Math.floor(g.length / 2)] : null;
    const p =
      c ??
      (e.bounds ? round({ lon: (e.bounds.minlon + e.bounds.maxlon) / 2, lat: (e.bounds.minlat + e.bounds.maxlat) / 2 }) : null);
    if (!p || !near(p, 120)) continue;
    const point =
      e.type === "way" && g
        ? g.reduce((a, q) => [a[0] + q[0] / g.length, a[1] + q[1] / g.length], [0, 0]).map((v) => Math.round(v * 1e5) / 1e5)
        : p;
    const key = t.name.toLowerCase().replace(/[^a-z\u0900-\u097f]/g, "");
    if (seen.has(key)) continue;
    seen.add(key);
    add(
      { type: "Point", coordinates: point },
      {
        kind: "poi",
        id: `${e.type[0]}${e.id}`,
        name: t["name:en"] ?? t.name,
        ...(t["name:mr"] ? { mr: t["name:mr"] } : {}),
        cat: category(t),
        ...(t.ele ? { ele: +t.ele } : {}),
      },
    );
  }

  const wallLength = Math.round(
    features
      .filter((x) => x.properties.kind === "wall")
      .reduce((s, x) => s + lengthOf(x.geometry.coordinates), 0),
  );
  const area = Math.round(rings.reduce((s, r) => Math.max(s, areaOf(r)), 0) / 1e4 * 10) / 10;
  const out = {
    slug: f.slug,
    center: centre,
    stats: { wall: wallLength, hectares: area },
    type: "FeatureCollection",
    features,
  };
  await writeFile(new URL(`public/layouts/${f.slug}.json`, root), JSON.stringify(out));
  const pois = features.filter((x) => x.properties.kind === "poi");
  summary.push(`  polys: ${features.filter((x) => x.geometry.type === "Polygon").map((x) => x.properties.kind + ":" + (x.properties.name ?? "-")).join(", ")}`);
  summary.push(
    `${f.slug.padEnd(12)} walls ${String(wallLength).padStart(5)}m  area ${area}ha  polys ${features.filter((x) => x.geometry.type === "Polygon").length}  trails ${features.filter((x) => /trail|steps/.test(x.properties.kind)).length}  pois ${pois.length}: ${pois.map((x) => `${x.properties.id} ${x.properties.name}[${x.properties.cat}]`).join("; ")}`,
  );
  console.log(summary.at(-1));
  await new Promise((s) => setTimeout(s, 1500));
}
