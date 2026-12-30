import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource-variable/fraunces/wght.css";
import "@fontsource/noto-sans-devanagari/devanagari-400.css";
import "maplibre-gl/dist/maplibre-gl.css";
import "./style.css";
export const metadata: Metadata = {
  title: "Swarajya 3D — The Fort Atlas",
  description:
    "An interactive relief atlas of fifteen forts of Chhatrapati Shivaji Maharaj, from the Sahyadri ridges to the Arabian Sea.",
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#12383c",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
