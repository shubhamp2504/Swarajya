import { useId } from "react";

// The Sanskrit inscription of the Rajmudra, the royal seal of
// Chhatrapati Shivaji Maharaj, set on a ring.
export const inscription =
  "प्रतिपच्चन्द्रलेखेव वर्धिष्णुर्विश्ववन्दिता । शाहसूनोः शिवस्यैषा मुद्रा भद्राय राजते ॥";

export function Rajmudra({ className = "" }: { className?: string }) {
  const id = useId().replace(/[^\w-]/g, "");
  const r = 82;
  return (
    <svg
      className={`rajmudra ${className}`}
      viewBox="0 0 200 200"
      aria-hidden="true"
    >
      <defs>
        <path
          id={`ring-${id}`}
          d={`M100,100 m-${r},0 a${r},${r} 0 1,1 ${2 * r},0 a${r},${r} 0 1,1 -${2 * r},0`}
        />
      </defs>
      <circle cx="100" cy="100" r="96" />
      <circle cx="100" cy="100" r="70" />
      <circle className="dots" cx="100" cy="100" r="92" />
      <text>
        <textPath
          href={`#ring-${id}`}
          textLength={2 * Math.PI * r - 4}
          lengthAdjust="spacing"
        >
          {inscription}
        </textPath>
      </text>
    </svg>
  );
}
