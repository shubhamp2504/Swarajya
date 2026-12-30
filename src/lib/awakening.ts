import { forts } from "../data/forts";

// Forts light up in the order they joined Swarajya; undated forts come last.
export const awakeningOrder = [...forts]
  .sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999))
  .map((f) => f.slug);
export const igniteStart = 600;
export const igniteStep = 330;
export const introLength = 9400;
