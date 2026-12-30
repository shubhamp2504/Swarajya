import type { Fort, Lang } from "../data/types";
export async function exportPassport(
  forts: Fort[],
  visited: string[],
  lang: Lang,
) {
  await document.fonts.ready;
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1920;
  const g = c.getContext("2d");
  if (!g) throw Error("Canvas unavailable");
  const img = new Image();
  img.src = "/terrain/konkan.webp";
  await img.decode();
  g.drawImage(img, 650, 550, 680, 1200, 0, 0, 1080, 1920);
  const wash = g.createLinearGradient(0, 0, 0, 1920);
  wash.addColorStop(0, "#0c3336d9");
  wash.addColorStop(0.5, "#0c3336a8");
  wash.addColorStop(1, "#0c2529fa");
  g.fillStyle = wash;
  g.fillRect(0, 0, 1080, 1920);
  const mr = lang === "mr";
  g.strokeStyle = "#dbb579";
  g.lineWidth = 2;
  g.strokeRect(40, 40, 1000, 1840);
  const text = (
    s: string,
    x: number,
    y: number,
    font: string,
    col = "#fff4dc",
  ) => {
    g.font = font;
    g.fillStyle = col;
    g.fillText(s, x, y);
  };
  text(
    "SWARAJYA 3D   /   FIELD RECORD",
    85,
    142,
    "30px 'Manrope Variable', sans-serif",
    "#e6ca99",
  );
  text(
    mr ? "दुर्ग पासपोर्ट" : "Fort Passport",
    80,
    380,
    `88px ${mr ? "'Noto Sans Devanagari'" : "'Fraunces Variable'"}, serif`,
  );
  text(
    `${visited.length} / ${forts.length}`,
    75,
    610,
    "148px Georgia",
    "#ffd094",
  );
  text(
    mr ? "भेट दिलेले किल्ले" : "ICONIC FORTS VISITED",
    85,
    686,
    "33px sans-serif",
  );
  forts.forEach((f, i) => {
    const x = i < 8 ? 90 : 570,
      y = 870 + (i % 8) * 96,
      yes = visited.includes(f.slug);
    g.beginPath();
    g.arc(x, y - 11, 10, 0, Math.PI * 2);
    g.strokeStyle = "#ebca91";
    if (yes) {
      g.fillStyle = "#efad65";
      g.fill();
    } else g.stroke();
    text(
      f.name[lang],
      x + 26,
      y,
      `35px ${mr ? "'Noto Sans Devanagari'" : "Georgia"}, serif`,
      yes ? "#fff4dc" : "#c2c9b8",
    );
  });
  text(
    mr ? "सह्याद्री ते अरबी समुद्र" : "FROM THE SAHYADRIS TO THE SEA",
    85,
    1770,
    "27px sans-serif",
    "#eece9e",
  );
  text("MAHARASHTRA  •  INDIA", 85, 1824, "22px sans-serif");
  const blob = await new Promise<Blob>((resolve, reject) =>
    c.toBlob(
      (b) => (b ? resolve(b) : reject(Error("PNG export failed"))),
      "image/png",
    ),
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Swarajya-Fort-Passport.png";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  return new File([blob], a.download, { type: "image/png" });
}
