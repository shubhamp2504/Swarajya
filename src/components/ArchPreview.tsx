"use client";

import { useEffect, useState } from "react";
import { Compass, Layers3 } from "lucide-react";
import type { Fort, Lang } from "../data/types";
import { landmarkNotes } from "../data/landmarks";

type PoiItem = {
  id: string;
  name: string;
  mr?: string;
  cat: string;
};

type Summary = {
  wall: number;
  hectares: number;
  pois: PoiItem[];
};

const cache = new Map<string, Summary>();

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

export function ArchPreview({
  fort,
  lang,
  onOpenPoi,
}: {
  fort: Fort;
  lang: Lang;
  onOpenPoi: (poiId?: string) => void;
}) {
  const [loaded, setLoaded] = useState<{ slug: string; summary: Summary } | null>(null);
  const mr = lang === "mr";

  useEffect(() => {
    if (cache.has(fort.slug)) return;
    let alive = true;
    fetch(`/layouts/${fort.slug}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!alive || !json) return;
        const pois: PoiItem[] = [];
        for (const ft of json.features ?? []) {
          if (ft.properties?.kind !== "poi") continue;
          const p = ft.properties as PoiItem;
          if (landmarkNotes[p.id]?.hidden) continue;
          pois.push(p);
        }
        pois.sort((a, b) => (rank[a.cat] ?? 99) - (rank[b.cat] ?? 99));
        const summary: Summary = {
          wall: json.stats?.wall ?? 0,
          hectares: json.stats?.hectares ?? 0,
          pois,
        };
        cache.set(fort.slug, summary);
        setLoaded({ slug: fort.slug, summary });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [fort.slug]);

  const data = cache.get(fort.slug) ?? (loaded?.slug === fort.slug ? loaded.summary : null);
  if (!data) return null;

  const wallLabel =
    data.wall > 0
      ? data.wall >= 1000
        ? `${(data.wall / 1000).toFixed(1)} km`
        : `${data.wall} m`
      : null;

  if (!wallLabel && data.hectares <= 0 && data.pois.length === 0) return null;

  return (
    <div className="arch-real">
      {(wallLabel || data.hectares > 0) && (
        <div className="arch-stats">
          {wallLabel && (
            <div>
              <small>{mr ? "तटबंदी" : "MAPPED WALLS"}</small>
              <span>{wallLabel}</span>
            </div>
          )}
          {data.hectares > 0 && (
            <div>
              <small>{mr ? "क्षेत्रफळ" : "ENCLOSURE"}</small>
              <span>{data.hectares} ha</span>
            </div>
          )}
        </div>
      )}
      {data.pois.length > 0 && (
        <>
          <div className="arch-head">
            <small>
              <Compass size={12} />{" "}
              {mr
                ? `प्रत्यक्ष आराखड्यातील ठिकाणे (${data.pois.length})`
                : `MAPPED LANDMARKS (${data.pois.length})`}
            </small>
            <button
              type="button"
              className="arch-3d-link"
              onClick={() => onOpenPoi(undefined)}
            >
              <Layers3 size={12} />
              {mr ? "३डी मध्ये पहा" : "View in 3D"}
            </button>
          </div>
          <div className="arch-pois">
            {data.pois.slice(0, 8).map((p) => {
              const note = landmarkNotes[p.id];
              const label = mr
                ? note?.name.mr ?? p.mr ?? p.name
                : note?.name.en ?? p.name;
              return (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => onOpenPoi(p.id)}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
