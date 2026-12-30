"use client";

import { useEffect, useRef } from "react";

// A swallow-tailed Bhagwa Jari Patka rendered as a waving cloth in raw WebGL,
// so the home page does not need to load Three.js.
const vertex = `
attribute vec2 aUv;
uniform float uTime;
uniform float uUnfurl;
uniform vec2 uScale;
varying vec2 vUv;
varying vec3 vNormal;
void main() {
  vUv = aUv;
  float x = aUv.x;
  float y = aUv.y;
  float u = uUnfurl;
  float amp = (0.085 + 0.03 * sin(uTime * 0.6)) * x + 0.2 * (1.0 - u) * x;
  float ph = x * 5.4 - uTime * 3.1 + y * 1.1;
  float ripple = x * 12.0 - uTime * 4.7 + y * 2.3;
  float z = sin(ph) * amp + sin(ripple) * 0.018 * x;
  float width = 1.5 * mix(0.12, 1.0, u);
  float dzdx = (cos(ph) * 5.4 * amp + cos(ripple) * 0.216 * x) / max(width, 0.2);
  float dzdy = cos(ph) * 1.1 * amp;
  float droop = (1.0 - u) * x * x * 0.55;
  vec3 p = vec3(x * width, y - 0.5 - droop, z);
  vNormal = normalize(vec3(-dzdx, -dzdy, 1.0));
  gl_Position = vec4((p.x - 0.75) * uScale.x, p.y * uScale.y, 0.0, 1.0 - p.z * 0.35);
}`;

const fragment = `
precision mediump float;
varying vec2 vUv;
varying vec3 vNormal;
float tri(vec2 p, vec2 a, vec2 b, vec2 c) {
  vec2 e0 = b - a, e1 = c - b, e2 = a - c;
  vec2 v0 = p - a, v1 = p - b, v2 = p - c;
  vec2 q0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
  vec2 q1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
  vec2 q2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
  float s = sign(e0.x * e2.y - e0.y * e2.x);
  vec2 d = min(min(vec2(dot(q0, q0), s * (v0.x * e0.y - v0.y * e0.x)),
                   vec2(dot(q1, q1), s * (v1.x * e1.y - v1.y * e1.x))),
                   vec2(dot(q2, q2), s * (v2.x * e2.y - v2.y * e2.x)));
  return -sqrt(d.x) * sign(d.y);
}
void main() {
  vec2 p = vec2(vUv.x * 1.5, vUv.y);
  float d = min(
    tri(p, vec2(0.0, 1.0), vec2(1.5, 0.66), vec2(0.0, 0.3)),
    tri(p, vec2(0.0, 0.7), vec2(1.32, 0.3), vec2(0.0, 0.0)));
  float alpha = 1.0 - smoothstep(-0.006, 0.006, d);
  if (alpha < 0.01) discard;
  vec3 saffron = mix(vec3(1.0, 0.53, 0.1), vec3(0.85, 0.29, 0.02),
    clamp(vUv.x * 0.5 + (1.0 - vUv.y) * 0.35, 0.0, 1.0));
  float jari = 1.0 - smoothstep(0.03, 0.042, -d);
  float stitch = 0.5 + 0.5 * sin((p.x - p.y) * 160.0);
  vec3 gold = mix(vec3(0.78, 0.56, 0.2), vec3(1.0, 0.88, 0.55), stitch);
  vec3 col = mix(saffron, gold, jari);
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  vec3 l = normalize(vec3(-0.45, 0.5, 0.75));
  float diff = 0.5 + 0.62 * max(dot(n, l), 0.0);
  float spec = pow(max(dot(n, normalize(l + vec3(0.0, 0.0, 1.0))), 0.0), 24.0);
  col = col * diff + vec3(1.0, 0.9, 0.7) * spec * (0.18 + 0.55 * jari);
  gl_FragColor = vec4(col * alpha, alpha);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
    throw new Error(gl.getShaderInfoLog(shader) ?? "Flag shader failed");
  return shader;
}

export function BhagwaFlag({
  unfurlDelay,
  className = "",
}: {
  unfurlDelay?: number;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const gl = el?.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
    });
    if (!el || !gl || gl.isContextLost()) return;
    let program: WebGLProgram;
    try {
      program = gl.createProgram()!;
      const vs = compile(gl, gl.VERTEX_SHADER, vertex),
        fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    } catch (e) {
      console.warn(e);
      return;
    }
    const cols = 48,
      rows = 24,
      uvs: number[] = [],
      indices: number[] = [];
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) uvs.push(i / cols, j / rows);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const a = j * (cols + 1) + i,
          b = a + cols + 1;
        indices.push(a, a + 1, b, a + 1, b + 1, b);
      }
    const vertices = gl.createBuffer(),
      faces = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(indices),
      gl.STATIC_DRAW,
    );
    gl.useProgram(program);
    const aUv = gl.getAttribLocation(program, "aUv");
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
    const uTime = gl.getUniformLocation(program, "uTime"),
      uUnfurl = gl.getUniformLocation(program, "uUnfurl"),
      uScale = gl.getUniformLocation(program, "uScale");
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0,
      visible = true;
    const draw = (now: number) => {
      const w = el.clientWidth,
        h = el.clientHeight;
      const ratio = Math.min(devicePixelRatio, 2);
      if (el.width !== Math.round(w * ratio)) {
        el.width = Math.round(w * ratio);
        el.height = Math.round(h * ratio);
      }
      gl.viewport(0, 0, el.width, el.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const elapsed = now - start - (unfurlDelay ?? 0);
      const k = unfurlDelay === undefined || still ? 1 : elapsed / 1700;
      const u = Math.max(0, Math.min(1, k));
      gl.uniform1f(uTime, still ? 0.9 : (now - start) / 1000);
      gl.uniform1f(uUnfurl, 1 - (1 - u) ** 3);
      gl.uniform2f(uScale, 1.2, 1.2 * (w / Math.max(h, 1)));
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    };
    const loop = (now: number) => {
      draw(now);
      if (!still && visible && !document.hidden)
        frame = requestAnimationFrame(loop);
    };
    const resume = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
    };
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) resume();
    });
    watch.observe(el);
    const size = new ResizeObserver(resume);
    size.observe(el);
    document.addEventListener("visibilitychange", resume);
    resume();
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", resume);
      // The canvas can be reused by the next effect run, so free resources
      // rather than losing the whole context.
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(faces);
      gl.deleteProgram(program);
    };
  }, [unfurlDelay]);
  return (
    <span className={`bhagwa ${className}`} aria-hidden="true">
      <span className="flag-pole" />
      <canvas ref={canvas} />
    </span>
  );
}
