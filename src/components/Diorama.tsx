"use client";

import { useEffect, useId, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import css from "./Diorama.module.css";

type Slug = "raigad" | "sindhudurg";
type Lang = "en" | "mr";
type Props = { slug: Slug; lang: Lang; onClose: () => void };
type Point = {
  at: [number, number, number];
  en: [string, string];
  mr: [string, string];
};
const features: Record<Slug, Point[]> = {
  raigad: [
    {
      at: [0, 2.65, 3.65],
      en: [
        "Mahadarwaja",
        "Twin rounded bastions frame the great gateway. Its stonework links the built fort to the dark basalt of the mountain.",
      ],
      mr: [
        "महादरवाजा",
        "दोन गोलाकार बुरुजांमध्ये महादरवाजा उभा आहे. त्याचे दगडी बांधकाम डोंगराच्या काळ्या कातळाशी एकरूप होते.",
      ],
    },
    {
      at: [1.55, 3.8, -0.45],
      en: [
        "Nagarkhana",
        "The drum house marks the entrance to the royal court. Its tall façade stands apart from the low platforms of the palace precinct.",
      ],
      mr: [
        "नगारखाना",
        "राजदरबाराच्या प्रवेशस्थानी नगारखाना आहे. राजवाड्याच्या परिसरातील कमी उंचीच्या चौथऱ्यांमधून त्याचा उंच दर्शनी भाग उठून दिसतो.",
      ],
    },
    {
      at: [-2.65, 2, -0.4],
      en: [
        "Hilltop plateau",
        "Terraces and courtyards follow the broad summit. Below them, bands of volcanic rock give the Sahyadri cliffs their stepped profile.",
      ],
      mr: [
        "माथ्यावरील पठार",
        "विस्तीर्ण माथ्यावर चौथरे आणि अंगणे आहेत. त्याखालील ज्वालामुखीजन्य खडकांच्या थरांमुळे सह्याद्रीच्या कड्यांना पायऱ्यांसारखा आकार दिसतो.",
      ],
    },
  ],
  sindhudurg: [
    {
      at: [3.85, 1.75, 1.65],
      en: [
        "Island ramparts",
        "The masonry follows the rocky outline of Kurte island. Rounded bastions punctuate the long walls above the surf.",
      ],
      mr: [
        "बेटाची तटबंदी",
        "कुरटे बेटाच्या खडकाळ किनाऱ्याच्या आकारानुसार तटबंदी वळते. लाटांवर उभ्या असलेल्या लांब तटात गोलाकार बुरुज दिसतात.",
      ],
    },
    {
      at: [-1.6, 1.65, 3.0],
      en: [
        "Sea gate",
        "The gateway is folded into the seaward wall. Seen as architecture, it reads as a quiet interruption in the continuous stone frontage.",
      ],
      mr: [
        "समुद्राकडील दरवाजा",
        "समुद्राकडील तटाच्या वळणात प्रवेशद्वार सामावले आहे. सलग दगडी बांधकामात त्याची कमान हलकेच उठून दिसते.",
      ],
    },
    {
      at: [-1.2, 2.1, -1.3],
      en: [
        "Island interior",
        "Shrines and trees share the sheltered space inside the walls. Their smaller scale contrasts with the broad sweep of the coastal masonry.",
      ],
      mr: [
        "बेटाचा अंतर्भाग",
        "तटबंदीच्या आतील जागेत देवळे आणि झाडे आहेत. त्यांच्या तुलनेत किनाऱ्यावरील दगडी तटाची भव्यता उठून दिसते.",
      ],
    },
  ],
};

const ui = {
  en: {
    study: "ARCHITECTURAL STUDY",
    raigad: "Raigad",
    sindhudurg: "Sindhudurg",
    note: "Interpretive model · Not surveyed or to scale",
    close: "Close",
    sound: "Ambient sound",
    noSound: "Audio unavailable",
    drag: "Drag to orbit · Pinch or scroll to zoom",
    still: "Illustrated view · 3D unavailable",
    sites: "Explore the architecture",
    left: "Rotate left",
    right: "Rotate right",
    reset: "Reset view",
  },
  mr: {
    study: "वास्तू अभ्यास",
    raigad: "रायगड",
    sindhudurg: "सिंधुदुर्ग",
    note: "संकल्पनात्मक प्रतिकृती · सर्वेक्षणावर किंवा अचूक प्रमाणावर आधारित नाही",
    close: "बंद करा",
    sound: "परिसराचा ध्वनी",
    noSound: "ध्वनी उपलब्ध नाही",
    drag: "फिरवण्यासाठी ओढा · झूम करण्यासाठी दोन बोटे वापरा किंवा स्क्रोल करा",
    still: "सचित्र दृश्य · ३डी उपलब्ध नाही",
    sites: "वास्तू जाणून घ्या",
    left: "डावीकडे फिरवा",
    right: "उजवीकडे फिरवा",
    reset: "मूळ दृश्य",
  },
};

const TAU = Math.PI * 2;
const radius = (a: number) =>
  1 +
  0.085 * Math.sin(3 * a + 0.5) +
  0.058 * Math.cos(5 * a - 0.8) +
  0.032 * Math.cos(8 * a);

function construct(scene: T.Scene, sea: boolean) {
  const cube = new T.BoxGeometry();
  const round = new T.CylinderGeometry(1, 1, 1, 18);
  const taper = new T.CylinderGeometry(0.9, 1, 1, 18);
  const roof = new T.ConeGeometry(1, 1, 4);
  const leaf = new T.IcosahedronGeometry(1, 0);
  const tile = new T.MeshStandardMaterial({
    roughness: 0.94,
    flatShading: true,
  });
  const batches = new Map<
    T.BufferGeometry,
    { matrix: T.Matrix4; color: T.Color }[]
  >();
  const dummy = new T.Object3D();
  const add = (
    geo: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    ry = 0,
    rz = 0,
  ) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(0, ry, rz);
    dummy.updateMatrix();
    if (!batches.has(geo)) batches.set(geo, []);
    batches
      .get(geo)!
      .push({ matrix: dummy.matrix.clone(), color: new T.Color(color) });
  };
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    ry = 0,
    rz = 0,
  ) => add(cube, x, y, z, w, h, d, c, ry, rz);
  const stone = sea ? "#a18365" : "#8b7969",
    cap = "#d2b68c",
    dark = "#595652";
  let seed = sea ? 46 : 218;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const base = sea ? 0.43 : 1.52;
  // Irregular strata share a rim; vertex colours vary by facet, not by object.
  const bands = sea
    ? [
        [-0.57, 1.14],
        [-0.03, 1.1],
        [0.19, 1.04],
        [base, 1],
      ]
    : [
        [-2.35, 1.19],
        [-2.23, 1.22],
        [-1.75, 1.17],
        [-1.67, 1.17],
        [-0.91, 1.09],
        [-0.79, 1.1],
        [0.02, 1.04],
        [0.14, 1.06],
        [0.92, 1.015],
        [1.15, 1.03],
        [base, 1],
      ];
  const palette = sea
    ? ["#4f5654", "#8f806b", "#b59878"]
    : [
        "#514c48",
        "#72675d",
        "#4e4847",
        "#69635e",
        "#555151",
        "#847262",
        "#5e5853",
        "#786756",
        "#6e685b",
        "#a58f67",
      ];
  const n = 64,
    vertices: number[] = [],
    colors: number[] = [];
  const rim = (a: number, r: number, y: number) => [
    5.35 * radius(a) * r * Math.cos(a),
    y,
    3.85 * radius(a) * r * Math.sin(a),
  ];
  const tri = (a: number[], b: number[], c: number[], color: string) => {
    vertices.push(...a, ...b, ...c);
    const tint = new T.Color(color).multiplyScalar(0.88 + 0.16 * random());
    for (let i = 0; i < 3; i++) colors.push(tint.r, tint.g, tint.b);
  };
  const rings = bands.map(([y, r], j) =>
    Array.from({ length: n }, (_, i) =>
      rim(
        (TAU * i) / n,
        r,
        j === bands.length - 1
          ? y
          : y +
              0.13 * Math.sin(i * 0.66 + j * 0.37) +
              0.09 * Math.cos(i * 0.28),
      ),
    ),
  );
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n,
        lo = rings[j - 1],
        hi = rings[j];
      tri(lo[i], hi[i], lo[k], palette[j - 1]);
      tri(hi[i], hi[k], lo[k], palette[j - 1]);
    }
  const top = rings[rings.length - 1];
  for (let i = 0; i < n; i++)
    tri([0, base, 0], top[(i + 1) % n], top[i], sea ? "#bda374" : "#aaa071");
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  scene.add(
    new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }),
    ),
  );

  const tower = (x: number, z: number, r: number, height: number) => {
    add(taper, x, base + height / 2, z, r, height, r, stone);
    for (const t of [0.27, 0.67, 0.95])
      add(
        round,
        x,
        base + height * t,
        z,
        r * (1 - 0.09 * t) + 0.025,
        0.055,
        r * (1 - 0.09 * t) + 0.025,
        t === 0.95 ? cap : dark,
      );
    for (let j = 0; j < 12; j++) {
      const a = (TAU * j) / 12;
      box(
        x + 0.8 * r * Math.sin(a),
        base + height + 0.085,
        z + 0.8 * r * Math.cos(a),
        0.19,
        0.19,
        0.13,
        stone,
        a,
      );
    }
  };
  const wall = (a: number[], b: number[], height: number) => {
    const dx = b[0] - a[0],
      dz = b[2] - a[2],
      len = Math.hypot(dx, dz),
      rot = -Math.atan2(dz, dx);
    const x = (a[0] + b[0]) / 2,
      z = (a[2] + b[2]) / 2;
    box(x, base + height / 2, z, len + 0.04, height, 0.26, stone, rot);
    box(x, base + height - 0.025, z, len + 0.055, 0.07, 0.31, cap, rot);
    const count = Math.max(1, Math.round(len / 0.37));
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      box(
        a[0] + t * dx,
        base + height + 0.08,
        a[2] + t * dz,
        0.18,
        0.17,
        0.24,
        stone,
        rot,
      );
    }
  };
  const gate = (x: number, z: number, scale: number) => {
    const s = scale,
      y = base;
    for (const sign of [-1, 1])
      box(
        x + sign * 0.58 * s,
        y + 0.56 * s,
        z,
        0.43 * s,
        1.12 * s,
        0.63 * s,
        stone,
      );
    for (let i = 0; i < 11; i++) {
      const a = ((i + 0.5) * Math.PI) / 11;
      box(
        x + Math.cos(a) * s * 0.48,
        y + s * (0.93 + 0.48 * Math.sin(a)),
        z,
        0.18 * s,
        0.24 * s,
        0.68 * s,
        i % 2 ? cap : "#b39a7d",
        0,
        a - Math.PI / 2,
      );
    }
  };
  const house = (x: number, z: number, w: number, d: number, h: number) => {
    box(x, base + 0.055, z, w + 0.22, 0.11, d + 0.22, dark);
    box(x, base + h / 2 + 0.09, z, w, h, d, "#dbbf91");
    box(
      x,
      base + 0.09 + h * 0.4,
      z + d / 2 + 0.012,
      w * 0.17,
      h * 0.78,
      0.025,
      "#4d433a",
    );
    add(
      roof,
      x,
      base + h + 0.34,
      z,
      w * 0.86,
      0.56,
      d * 0.86,
      "#9d543a",
      Math.PI / 4,
    );
  };
  const flagX = sea ? 0.6 : 1.48,
    flagZ = sea ? -0.55 : -0.55,
    flagY = base + (sea ? 2.66 : 3.15);
  add(
    round,
    flagX,
    (base + flagY) / 2,
    flagZ,
    0.033,
    flagY - base,
    0.033,
    "#483c32",
  );
  const time = { value: 0 };
  const flagGeo = new T.PlaneGeometry(1.17, 0.48, 16, 5);
  flagGeo.translate(0.585, -0.24, 0);
  const flagMat = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { t: time },
    vertexShader: `uniform float t; varying vec2 v; void main(){v=uv;vec3 p=position;p.y*=1.-.82*uv.x;p.y+=.07*uv.x*sin(uv.x*5.-t*2.);p.z+=.17*uv.x*sin(uv.x*9.-t*2.8+uv.y*.8);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec2 v;void main(){gl_FragColor=vec4(mix(vec3(.75,.12,.016),vec3(1.,.39,.025),v.y*.65+.25),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
  });
  const flag = new T.Mesh(flagGeo, flagMat);
  flag.position.set(flagX, flagY, flagZ);
  scene.add(flag);
  if (sea) {
    const pts = Array.from({ length: 32 }, (_, i) =>
      rim((i * TAU) / 32, 0.88, base),
    );
    // Leave the sea-gate bay open, rather than putting a door on a solid wall.
    for (let i = 0; i < 32; i++) {
      if (i !== 9 && i !== 10) wall(pts[i], pts[(i + 1) % 32], 0.85);
      if (i % 4 === 0 || i === 9 || i === 11)
        tower(pts[i][0], pts[i][2], 0.48, 0.99);
    }
    gate((pts[9][0] + pts[11][0]) / 2, (pts[9][2] + pts[11][2]) / 2, 0.86);
    house(-1.3, -1.25, 1.18, 1.32, 0.65);
    house(1.55, -1.35, 0.88, 1.1, 0.56);
    house(0.55, 1.15, 0.86, 0.65, 0.41);
    // Palm crowns use paired, drooping leaflets on each radial frond.
    for (const [x, z, h] of [
      [-3, 0.1, 1.52],
      [-2.62, 0.36, 1.24],
      [2.75, -0.1, 1.53],
      [1.2, -2, 1.22],
      [0.1, -1.6, 1.45],
    ]) {
      add(taper, x, base + h / 2, z, 0.072, h, 0.072, "#856b49", 0, 0.075);
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8 + random() * 0.32;
        for (let j = 0; j < 3; j++) {
          const r = (j + 1) * 0.18;
          add(
            leaf,
            x + Math.cos(a) * r - 0.06,
            base + h + 0.13 * Math.sin(j * 1.45) - j * 0.047,
            z + Math.sin(a) * r,
            0.29 - j * 0.045,
            0.068,
            0.135 - j * 0.019,
            j % 2 ? "#687948" : "#536d46",
            -a,
          );
        }
      }
    }
    const water = new T.ShaderMaterial({
      uniforms: { t: time },
      side: T.DoubleSide,
      vertexShader: `uniform float t;varying vec2 p; void main(){p=position.xy;vec3 q=position;q.z+=.026*sin(3.*p.x+1.2*p.y+t)+.019*cos(p.y*5.-t*.9);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
      fragmentShader: `uniform float t;varying vec2 p;void main(){vec2 uv=vec2(p.x/5.35,-p.y/3.85);float a=atan(uv.y,uv.x);float rim=1.+.085*sin(3.*a+.5)+.058*cos(5.*a-.8)+.032*cos(8.*a);float d=length(uv)-rim;float w=sin(p.y*9.+1.7*sin(p.x*2.+t*.5)+t*1.2);float f=pow(.5+.5*cos(d*100.-t*2.+sin(a*23.)),6.)*(1.-smoothstep(.09,.48,d));vec3 col=mix(vec3(.016,.14,.17),vec3(.09,.39,.39),1.-smoothstep(.03,.8,d));col+=.028*w+vec3(.46,.55,.48)*f+vec3(.19,.16,.085)*pow(max(w,0.),18.)*(.5+.5*sin(p.x*1.7+p.y));gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    });
    const waterGeo = new T.RingGeometry(0.001, 8.65, 112, 32);
    const waterMesh = new T.Mesh(waterGeo, water);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.y = 0.015;
    scene.add(waterMesh);
    add(round, 0, -0.25, 0, 8.65, 0.49, 8.65, "#355352");
  } else {
    const pts = Array.from({ length: 24 }, (_, i) =>
      rim((i * TAU) / 24, 0.91, base),
    );
    for (let i = 0; i < 24; i++) {
      if (i !== 5 && i !== 6) wall(pts[i], pts[(i + 1) % 24], 0.48);
      if (i % 6 === 2) tower(pts[i][0], pts[i][2], 0.37, 0.63);
    }
    gate(0, 3.49, 1.02);
    tower(-1.06, 3.39, 0.6, 1.11);
    tower(1.06, 3.35, 0.6, 1.12);
    for (let i = 0; i < 15; i++)
      box(
        -0.045 * i,
        base - 0.095 * i - 0.05,
        3.62 + i * 0.135,
        1.06,
        0.16,
        0.28,
        i % 2 ? stone : "#a48f76",
        -0.12,
      );
    box(0.4, base + 0.075, -0.75, 3.95, 0.15, 2.55, "#baaa86");
    for (let i = 0; i < 4; i++)
      box(
        -1.27,
        base + 0.135 + i * 0.095,
        -0.75,
        1.1 - i * 0.15,
        0.1,
        2.02 - i * 0.15,
        stone,
      );
    gate(1.48, -0.55, 1.15);
    for (const s of [-1, 1])
      box(1.48 + s * 0.82, base + 0.91, -0.55, 0.4, 1.82, 0.96, stone);
    box(1.48, base + 1.86, -0.55, 2.21, 0.2, 1.04, cap);
    for (let i = -2; i <= 2; i++)
      box(1.48 + i * 0.41, base + 2.13, -0.55, 0.15, 0.4, 0.59, stone);
    box(1.48, base + 2.4, -0.55, 2.19, 0.15, 0.92, cap);
    for (let i = 0; i < 5; i++) {
      box(-3.42 + i * 0.51, base + 0.17, 1.05, 0.41, 0.34, 1.09, stone);
      box(-3.52 + i * 0.54, base + 0.19, -1.05, 0.42, 0.38, 0.83, "#a58a71");
    }
    house(-0.12, -2.04, 1.2, 0.73, 0.49);
    for (let i = 0; i < 24; i++) {
      const a = (TAU * i) / 24,
        r = 0.79 + random() * 0.12;
      const [x, , z] = rim(a, r, base);
      if (z > 2.3 || (x > 0 && Math.abs(z) < 1.25)) continue;
      const h = 0.26 + random() * 0.23;
      add(round, x, base + 0.15, z, 0.052, 0.3, 0.052, "#685336");
      add(
        leaf,
        x,
        base + 0.22 + h * 0.49,
        z,
        h * 0.81,
        h,
        h * 0.86,
        i % 3 ? "#647047" : "#758154",
        a,
      );
    }
  }
  batches.forEach((items, g) => {
    const mesh = new T.InstancedMesh(g, tile, items.length);
    items.forEach((it, i) => {
      mesh.setMatrixAt(i, it.matrix);
      mesh.setColorAt(i, it.color);
    });
    scene.add(mesh);
  });
  return time;
}

function Plate({ sea }: { sea: boolean }) {
  return (
    <svg className={css.plate} viewBox="0 0 640 280" aria-hidden="true">
      <circle cx="435" cy="78" r="37" fill="#dfb57b" />
      <path
        fill="#b6ac91"
        d="M0 175l86-48 62 16 68-43 82 40 86-53 69 35 51-28 136 64v122H0z"
      />
      <path
        fill={sea ? "#708f88" : "#898b71"}
        d="M0 186l111-27 90 18 89-26 86 12 105-27 159 24v120H0z"
      />
      <path
        fill={sea ? "#4f7776" : "#655e51"}
        d={
          sea
            ? "M65 199l85-29 126-14 142 4 146 31-109 39-186 9z"
            : "M72 190l67-22 100-46 137-14 134 37 54 46-99 52-183 14-119-26z"
        }
      />
      <path fill="#ad9973" d="M118 166l108-39 144-14 130 37-91 41-156 12z" />
      <path
        fill="#746957"
        d="M118 156l135 35 147-13 100-39v17l-100 40-147 13-135-36z"
      />
      {[145, 213, 301, 397, 462].map((x, i) => (
        <g
          key={x}
          transform={`translate(${x} ${[165, 182, 188, 180, 156][i]})`}
        >
          <path fill="#655c50" d="M-12-5q11-5 24 0v14q-11 7-24 0z" />
          <ellipse cy="-5" rx="12" ry="4" fill="#b29d79" />
        </g>
      ))}
      <path fill="#d1b992" d="M269 153v-34l21-6 37 8v34l-22 7z" />
      <path fill="#7c705d" d="M305 128l22-7v34l-22 7z" />
      <path fill="#65574b" d="M277 154v-14q7-14 14 1v16z" />
      <path fill="#865b41" d="M262 120l25-20 46 20-25 10z" />
      <path stroke="#544939" strokeWidth="2" d="M287 105V65" />
      <path fill="#ce682a" d="M288 65l29 6-29 8z" />
    </svg>
  );
}

export default function Diorama(props: Props) {
  return <DioramaStudy key={props.slug} {...props} />;
}

function DioramaStudy({ slug, lang, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null),
    host = useRef<HTMLDivElement>(null),
    pins = useRef<(HTMLButtonElement | null)[]>([]);
  const command = useRef<((n: number) => void) | null>(null),
    audio = useRef<AudioContext | null>(null);
  const [selected, setSelected] = useState(0),
    [ready, setReady] = useState(false),
    [sound, setSound] = useState(false),
    [audioError, setAudioError] = useState(false);
  const title = useId(),
    t = ui[lang],
    sites = features[slug];
  useEffect(() => {
    const modal = dialog.current!,
      focus = document.activeElement,
      overflow = document.body.style.overflow;
    modal.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      modal.close();
      document.body.style.overflow = overflow;
      if (focus instanceof HTMLElement && focus.isConnected)
        focus.focus({ preventScroll: true });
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
  useEffect(() => {
    const node = host.current!;
    const scene = new T.Scene(),
      sea = slug === "sindhudurg";
    let renderer: T.WebGLRenderer | undefined,
      controls: OrbitControls | undefined,
      observer: ResizeObserver | undefined,
      frame = 0,
      live = true;
    const lost = (event: Event) => {
      event.preventDefault();
      live = false;
      cancelAnimationFrame(frame);
      setReady(false);
    };
    try {
      renderer = new T.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      const gl = renderer;
      gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
      gl.setClearColor(0, 0);
      node.appendChild(gl.domElement);
      gl.domElement.setAttribute("aria-hidden", "true");
      gl.domElement.addEventListener("webglcontextlost", lost);
      const camera = new T.PerspectiveCamera(34, 1, 0.1, 120);
      const orbit = new OrbitControls(camera, gl.domElement);
      controls = orbit;
      orbit.enablePan = false;
      orbit.enableDamping = true;
      orbit.dampingFactor = 0.11;
      orbit.minDistance = 8;
      orbit.maxDistance = 50;
      orbit.maxPolarAngle = Math.PI * 0.46;
      orbit.minPolarAngle = 0.15;
      const target = new T.Vector3(0, sea ? 0.25 : 0.4, 0);
      const home = () => {
        const dist = (sea ? 24 : 19) * Math.max(1, 0.98 / camera.aspect);
        orbit.target.copy(target);
        camera.position
          .copy(target)
          .add(new T.Vector3(0.55, 0.65, 1).normalize().multiplyScalar(dist));
        orbit.update();
      };
      command.current = (n) => {
        if (!n) {
          home();
          return;
        }
        camera.position
          .sub(orbit.target)
          .applyAxisAngle(new T.Vector3(0, 1, 0), n * 0.34)
          .add(orbit.target);
        orbit.update();
      };
      scene.add(new T.HemisphereLight(0xffeed2, 0x767264, 2.15));
      const sun = new T.DirectionalLight(0xffdb9e, 3.05);
      sun.position.set(-6, 11, 6);
      scene.add(sun);
      const time = construct(scene, sea);
      const resize = () => {
        const w = Math.max(1, node.clientWidth),
          h = Math.max(1, node.clientHeight);
        gl.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        home();
      };
      resize();
      observer = new ResizeObserver(resize);
      observer.observe(node);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
      const spots = features[slug].map((f) => new T.Vector3(...f.at)),
        projected = new T.Vector3();
      let last = -Infinity,
        first = true;
      const draw = (ms: number) => {
        if (!live) return;
        if (!document.hidden && ms - last >= 1000 / 36) {
          last = ms;
          time.value = reduce.matches ? 0 : ms * 0.001;
          orbit.update();
          gl.render(scene, camera);
          spots.forEach((p, i) => {
            const el = pins.current[i];
            if (!el) return;
            projected.copy(p).project(camera);
            el.style.left = `${50 + 50 * projected.x}%`;
            el.style.top = `${50 - 50 * projected.y}%`;
            el.style.visibility =
              projected.z < 1 &&
              Math.abs(projected.x) < 0.96 &&
              Math.abs(projected.y) < 0.96
                ? "visible"
                : "hidden";
          });
          if (first) {
            first = false;
            setReady(true);
          }
        }
        frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    } catch {
      live = false;
    }
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      controls?.dispose();
      command.current = null;
      const geometries = new Set<T.BufferGeometry>(),
        materials = new Set<T.Material>();
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          geometries.add(obj.geometry);
          (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(
            (m: T.Material) => materials.add(m),
          );
          if (obj instanceof T.InstancedMesh) obj.dispose();
        }
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      if (renderer) {
        renderer.domElement.removeEventListener("webglcontextlost", lost);
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      }
    };
  }, [slug]);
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
      const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
        data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        volume = ctx.createGain(),
        lfo = ctx.createOscillator(),
        depth = ctx.createGain();
      src.buffer = buf;
      src.loop = true;
      filter.type = "lowpass";
      filter.frequency.value = slug === "sindhudurg" ? 650 : 380;
      volume.gain.value = 0.079;
      depth.gain.value = 0.034;
      lfo.frequency.value = slug === "sindhudurg" ? 0.12 : 0.077;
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
          <div>
            <div className={css.kicker}>
              {t.study} / {slug === "raigad" ? "01" : "02"}
            </div>
            <h2 id={title}>{t[slug]}</h2>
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
          {!ready && <Plate sea={slug === "sindhudurg"} />}
          <div
            className={css.canvas}
            ref={host}
            style={!ready ? { visibility: "hidden" } : undefined}
          />
          {sites.map((p, i) => (
            <button
              type="button"
              hidden={!ready}
              key={i}
              ref={(el) => {
                pins.current[i] = el;
              }}
              className={css.pin}
              aria-label={p[lang][0]}
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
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
                onClick={() => command.current?.(-1)}
              >
                ↶
              </button>
              <button
                type="button"
                aria-label={t.reset}
                title={t.reset}
                onClick={() => command.current?.(0)}
              >
                ⌂
              </button>
              <button
                type="button"
                aria-label={t.right}
                title={t.right}
                onClick={() => command.current?.(1)}
              >
                ↷
              </button>
            </div>
          )}
        </div>
        <div className={css.meta}>
          <span>{ready ? t.drag : t.still}</span>
          <button type="button" aria-pressed={sound} onClick={toggleAudio}>
            <span aria-hidden="true">{sound ? "◉" : "○"}</span>{" "}
            {audioError ? t.noSound : t.sound}
          </button>
        </div>
        <section className={css.notes} aria-label={t.sites}>
          <div className={css.chips}>
            {sites.map((p, i) => (
              <button
                type="button"
                key={i}
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
              >
                <b>0{i + 1}</b> {p[lang][0]}
              </button>
            ))}
          </div>
          <p aria-live="polite" aria-atomic="true">
            {sites[selected][lang][1]}
          </p>
          <small>{t.note}</small>
        </section>
      </div>
    </dialog>
  );
}
