import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource-variable/fraunces/wght.css";
import "@fontsource/noto-sans-devanagari/devanagari-400.css";
import "@fontsource/tiro-devanagari-marathi/devanagari-400.css";
import "maplibre-gl/dist/maplibre-gl.css";
import "./style.css";
// Runs before first paint so the opening sequence never flashes the hero.
const intro = `try{var s=localStorage.getItem("swarajya.awakened");if(!s&&location.pathname.indexOf("/fort/")<0&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="play"}catch(e){}`;
export const metadata: Metadata = {
  title: "Swarajya 3D — The Fort Atlas",
  description:
    "An interactive relief atlas of fifteen forts of Chhatrapati Shivaji Maharaj, from the Sahyadri ridges to the Arabian Sea.",
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f0d0b",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: intro }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
