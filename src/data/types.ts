export type Lang = "en" | "mr";
export type Text = { en: string; mr: string };

export type Fort = {
  slug: string;
  name: Text;
  district: Text;
  type: "hill" | "sea" | "land";
  /** Representative site point [longitude, latitude], not a trailhead. */
  coords: [number, number];
  /** Approximate metres above sea level, not ascent or wall height. */
  elevation: number | null;
  /** Year of the featured event, not necessarily the foundation date. */
  year: number | null;
  event: Text;
  confidence: "verified" | "disputed" | "tradition";
  story: Text;
  architecture: Text;
  visit: Text;
  origin: Text;
  figure: Text;
  difficulty: Text;
  media?: { url: string; credit: string; license: string; source: string };
  sources: { label: string; url: string }[];
  aliases?: string[];
};
