import {
  Car,
  Earth,
  ExternalLink,
  Footprints,
  Map as MapIcon,
  Satellite,
} from "lucide-react";
import type { Fort, Lang } from "../data/types";

const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY;

export function googleLinks(f: Fort) {
  const [lng, lat] = f.coords;
  const at = `${lat},${lng}`;
  const altitude = f.elevation ?? 0;
  return {
    place: `https://www.google.com/maps/search/?api=1&query=${at}`,
    satellite: `https://www.google.com/maps/@?api=1&map_action=map&center=${at}&zoom=16&basemap=satellite`,
    street: `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${at}`,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${at}`,
    earth: `https://earth.google.com/web/@${at},${altitude}a,1800d,35y,0h,62t,0r`,
  };
}

export function GoogleView({ fort, lang }: { fort: Fort; lang: Lang }) {
  const mr = lang === "mr";
  const t = (en: string, m: string) => (mr ? m : en);
  const links = googleLinks(fort);
  const [lng, lat] = fort.coords;
  const items = [
    [links.satellite, Satellite, t("Satellite", "उपग्रह दृश्य")],
    [links.earth, Earth, t("Google Earth 3D", "गूगल अर्थ 3D")],
    [links.street, Footprints, t("Street View", "स्ट्रीट व्ह्यू")],
    [links.directions, Car, t("Directions", "मार्ग")],
  ] as const;
  return (
    <section className="google-view">
      {key ? (
        <iframe
          title={t(
            `${fort.name.en} on Google Maps`,
            `${fort.name.mr} गूगल नकाशावर`,
          )}
          src={`https://www.google.com/maps/embed/v1/place?key=${key}&q=${lat},${lng}&center=${lat},${lng}&zoom=16&maptype=satellite&language=${lang}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <a
          className="google-hero"
          href={links.place}
          target="_blank"
          rel="noreferrer"
        >
          <MapIcon size={18} />
          <span>
            <b>{t("Open in Google Maps", "गूगल नकाशावर उघडा")}</b>
            <small>
              {lat.toFixed(4)}°N, {lng.toFixed(4)}°E
            </small>
          </span>
          <ExternalLink size={14} />
        </a>
      )}
      <div className="google-links">
        {items.map(([href, Icon, label]) => (
          <a key={href} href={href} target="_blank" rel="noreferrer">
            <Icon size={15} />
            {label}
          </a>
        ))}
      </div>
    </section>
  );
}
