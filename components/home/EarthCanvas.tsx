"use client";

import { useEffect, useRef } from "react";

/* ── Vertex Shader ─────────────────────────────────────────────────────── */
const VS = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

/* ── Fragment Shader ───────────────────────────────────────────────────── */
const FS = `
precision highp float;
varying vec2 vUv;

uniform sampler2D uDay;
uniform sampler2D uNight;
uniform sampler2D uClouds;
uniform float uRot;
uniform float uCloudRot;
uniform vec2 uRes;

#define PI 3.14159265359

void main(){
  vec2 uv = (gl_FragCoord.xy / uRes) * 2.0 - 1.0;
  uv.x *= uRes.x / uRes.y;

  float R = 0.72;
  vec3 ro = vec3(0.0, 0.0, 2.5);
  vec3 rd = normalize(vec3(uv, -1.8));

  float b = dot(ro, rd);
  float c = dot(ro, ro) - R * R;
  float h = b * b - c;

  if(h < 0.0){
    /* Outer atmospheric rim glow */
    float d = length(uv);
    if(d < R * 1.3){
      float rim = pow((R * 1.3 - d) / (R * 0.3), 3.5);
      gl_FragColor = vec4(0.3, 0.55, 0.95, rim * 0.5);
    } else {
      gl_FragColor = vec4(0.0);
    }
    return;
  }

  float t = -b - sqrt(h);
  vec3 p = ro + t * rd;
  vec3 n = normalize(p);

  /* Spherical UV */
  float lat = asin(n.y) / PI + 0.5;
  float lng = atan(n.x, n.z) / (2.0 * PI) + 0.5;

  vec2 uvE = vec2(fract(lng + uRot), lat);
  vec2 uvC = vec2(fract(lng + uCloudRot), lat);

  vec4 day   = texture2D(uDay,   uvE);
  vec4 night = texture2D(uNight, uvE);
  vec4 cloud = texture2D(uClouds, uvC);

  /* Lighting */
  vec3 sun = normalize(vec3(-0.75, 0.45, 1.1));
  float diff = max(dot(n, sun), 0.0);

  /* Specular (ocean only — detect by the dark blue of the day texture) */
  float oceanMask = smoothstep(0.12, 0.04, day.g - day.b * 0.3);
  vec3 refl = reflect(-sun, n);
  float spec = pow(max(dot(normalize(ro - p), refl), 0.0), 24.0) * 0.6 * oceanMask;

  /* Day composite */
  vec3 dayC = day.rgb * (0.35 + 0.65 * diff) + vec3(spec);
  dayC = mix(dayC, vec3(0.95, 0.97, 1.0), cloud.r * 0.65 * diff);

  /* Night composite */
  vec3 nightC = night.rgb * 1.8;
  nightC = mix(nightC, vec3(0.01, 0.02, 0.04), cloud.r * 0.5);

  /* Terminator blend */
  float term = smoothstep(-0.12, 0.18, dot(n, sun));
  vec3 col = mix(nightC, dayC, term);

  /* Fresnel atmospheric inner glow */
  float fres = pow(1.0 - max(dot(n, vec3(0.0, 0.0, 1.0)), 0.0), 3.5);
  col += vec3(0.3, 0.6, 1.0) * fres * 0.55 * (0.3 + 0.7 * term);

  gl_FragColor = vec4(col, 1.0);
}`;

/* ── Procedural texture builders ───────────────────────────────────────── */

function buildDayTexture(): HTMLCanvasElement {
  const W = 1024, H = 512;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;

  /* Ocean base */
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0c1e3a");
  bg.addColorStop(0.5, "#0d2347");
  bg.addColorStop(1, "#0a1930");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  /* Helper to draw continent blobs */
  const land = (pts: [number, number][], fill: string) => {
    g.beginPath();
    pts.forEach(([x, y], i) => i === 0 ? g.moveTo(x, y) : g.lineTo(x, y));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };

  /* Simplified continent polygons (x in 0‑1024, y in 0‑512) */
  // North America
  land([
    [110,80],[90,100],[80,120],[70,145],[85,160],[105,175],[130,190],
    [145,180],[165,165],[175,150],[180,130],[195,115],[200,100],[210,85],
    [200,70],[180,60],[155,55],[135,60],[120,70]
  ], "#1b4a2d");

  // Central America
  land([
    [130,190],[140,200],[145,215],[155,220],[160,225],[155,210],[145,200],[135,195]
  ], "#265c38");

  // South America
  land([
    [160,225],[175,230],[190,250],[205,270],[215,295],[210,320],[200,345],
    [190,360],[175,365],[165,350],[155,330],[145,305],[140,280],[145,260],[150,240]
  ], "#1e5030");

  // Europe
  land([
    [480,80],[470,90],[465,105],[470,115],[485,120],[500,125],[515,118],
    [530,112],[540,105],[545,95],[540,80],[525,72],[510,68],[495,72]
  ], "#2a5c3a");

  // Africa
  land([
    [480,145],[475,160],[470,180],[475,200],[480,225],[490,250],[500,270],
    [510,285],[520,290],[535,280],[545,260],[550,240],[555,220],[550,200],
    [540,180],[530,165],[520,150],[505,142],[490,140]
  ], "#3a6a35");

  // Middle East / India
  land([
    [560,110],[570,120],[585,130],[600,140],[615,155],[625,170],[630,160],
    [625,145],[620,130],[615,118],[600,108],[585,100],[570,100]
  ], "#3e6930");

  // Russia / Northern Asia
  land([
    [520,55],[540,50],[570,48],[610,45],[650,42],[700,40],[740,42],
    [770,50],[790,60],[800,72],[790,85],[770,90],[740,92],[710,88],
    [680,82],[650,78],[620,72],[590,68],[560,65],[540,62]
  ], "#1d4a2e");

  // China / SE Asia
  land([
    [660,95],[680,100],[700,110],[720,120],[740,130],[755,140],[765,155],
    [758,160],[745,150],[730,140],[715,130],[700,122],[685,115],[670,105]
  ], "#2a5a35");

  // Japan / Korea
  land([
    [780,85],[785,95],[790,108],[793,115],[790,120],[785,112],[780,100],[778,90]
  ], "#2e5e38");

  // Australia
  land([
    [740,260],[760,252],[785,250],[810,258],[825,270],[830,285],[822,300],
    [805,308],[785,305],[768,295],[755,282],[745,270]
  ], "#4a6830");

  // Greenland
  land([
    [380,35],[395,28],[415,25],[435,30],[440,45],[430,58],[410,62],[390,55],[382,42]
  ], "#d8e4ef");

  // Antarctica
  land([
    [0,480],[80,472],[160,468],[260,470],[380,475],[500,478],[620,475],
    [740,470],[860,472],[960,478],[1024,480],[1024,512],[0,512]
  ], "#dce8f2");

  return c;
}

function buildNightTexture(): HTMLCanvasElement {
  const W = 1024, H = 512;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;

  g.fillStyle = "#010204";
  g.fillRect(0, 0, W, H);

  /* City light clusters — [x, y, brightness 0‑1] */
  const cities: [number, number, number][] = [
    // US East Coast
    [200,100,1],[210,105,0.9],[215,98,0.8],[195,108,0.7],[220,112,0.6],
    // US West Coast
    [115,110,0.9],[120,118,0.7],[108,125,0.6],
    // US Central
    [160,105,0.6],[170,110,0.5],[175,115,0.5],
    // Mexico
    [140,170,0.7],[148,178,0.5],
    // Brazil
    [210,310,0.8],[200,320,0.7],[195,305,0.6],[220,295,0.5],
    // Argentina
    [185,350,0.6],[178,355,0.5],
    // UK
    [485,85,0.9],[490,80,0.7],
    // France / Germany / Low Countries
    [500,90,0.9],[510,88,0.85],[505,95,0.8],[515,92,0.7],[520,85,0.6],
    // Italy / Spain
    [505,108,0.7],[495,105,0.6],[480,105,0.6],
    // Poland / East Europe
    [530,82,0.6],[540,78,0.5],[535,90,0.5],
    // Turkey
    [555,108,0.6],[560,105,0.5],
    // Middle East
    [575,135,0.5],[585,140,0.4],
    // India
    [620,155,0.9],[615,165,0.8],[628,170,0.7],[610,148,0.6],[635,160,0.6],
    [625,180,0.5],
    // China East
    [710,115,0.9],[720,120,0.85],[730,125,0.8],[725,110,0.7],[735,118,0.6],
    [700,130,0.5],
    // Japan
    [785,100,0.9],[790,108,0.8],[788,95,0.7],
    // Korea
    [770,100,0.7],[775,105,0.5],
    // SE Asia
    [745,155,0.6],[750,160,0.5],[720,165,0.4],
    // Nigeria / West Africa
    [490,210,0.5],[485,215,0.4],
    // Egypt / North Africa
    [540,165,0.6],[535,170,0.4],
    // South Africa
    [530,310,0.6],[525,305,0.5],
    // Australia
    [810,285,0.7],[800,295,0.5],[785,290,0.4],
  ];

  cities.forEach(([x, y, br]) => {
    /* Core */
    g.fillStyle = `rgba(253,224,71,${br * 0.95})`;
    g.beginPath();
    g.arc(x, y, 2, 0, Math.PI * 2);
    g.fill();
    /* Bloom */
    const rad = g.createRadialGradient(x, y, 0, x, y, 10 * br);
    rad.addColorStop(0, `rgba(234,179,8,${0.4 * br})`);
    rad.addColorStop(1, "rgba(234,179,8,0)");
    g.fillStyle = rad;
    g.beginPath();
    g.arc(x, y, 10 * br, 0, Math.PI * 2);
    g.fill();
  });

  return c;
}

function buildCloudTexture(): HTMLCanvasElement {
  const W = 1024, H = 512;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;

  g.clearRect(0, 0, W, H);

  const systems = [
    { cx: 180, cy: 140, rx: 90, ry: 32 },
    { cx: 420, cy: 200, rx: 110, ry: 40 },
    { cx: 700, cy: 100, rx: 80, ry: 28 },
    { cx: 100, cy: 310, rx: 100, ry: 35 },
    { cx: 600, cy: 280, rx: 120, ry: 42 },
    { cx: 850, cy: 180, rx: 70, ry: 22 },
    { cx: 300, cy:  80, rx: 60, ry: 18 },
    { cx: 550, cy: 360, rx: 95, ry: 30 },
    { cx: 920, cy: 300, rx: 75, ry: 25 },
  ];

  systems.forEach(({ cx, cy, rx, ry }) => {
    const rad = g.createRadialGradient(cx, cy, 0, cx, cy, rx);
    rad.addColorStop(0, "rgba(255,255,255,0.75)");
    rad.addColorStop(0.4, "rgba(255,255,255,0.35)");
    rad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = rad;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0.15, 0, Math.PI * 2);
    g.fill();
  });

  return c;
}

/* ── WebGL helpers ─────────────────────────────────────────────────────── */

function compileShader(gl: WebGLRenderingContext, src: string, type: number) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error("Shader error:", gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function uploadTex(gl: WebGLRenderingContext, img: HTMLCanvasElement) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

/* ── Component ─────────────────────────────────────────────────────────── */

export function EarthCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      (canvas.getContext("webgl", { alpha: true, antialias: true }) ??
       canvas.getContext("experimental-webgl", { alpha: true, antialias: true })) as
        WebGLRenderingContext | null;

    if (!gl) {
      console.warn("[EarthCanvas] WebGL unavailable");
      return;
    }

    /* Compile & link */
    const vs = compileShader(gl, VS, gl.VERTEX_SHADER);
    const fs = compileShader(gl, FS, gl.FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error("Link error:", gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);

    /* Full-screen quad */
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1,
    ]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    /* Textures */
    const dayTex   = uploadTex(gl, buildDayTexture());
    const nightTex = uploadTex(gl, buildNightTexture());
    const cloudTex = uploadTex(gl, buildCloudTexture());

    gl.uniform1i(gl.getUniformLocation(prog, "uDay"),   0);
    gl.uniform1i(gl.getUniformLocation(prog, "uNight"), 1);
    gl.uniform1i(gl.getUniformLocation(prog, "uClouds"), 2);

    const uRot      = gl.getUniformLocation(prog, "uRot");
    const uCloudRot = gl.getUniformLocation(prog, "uCloudRot");
    const uRes      = gl.getUniformLocation(prog, "uRes");

    /* Resize handler */
    function resize() {
      if (!canvas || !gl) return;
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width  = r.width  * dpr;
      canvas.height = r.height * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    resize();
    window.addEventListener("resize", resize);

    /* Animation */
    let rot = 0;
    let cRot = 0;
    let animId = 0;

    function frame() {
      if (!gl || !canvas) return;

      rot  += 0.00025;
      cRot += 0.00035;

      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, dayTex);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, nightTex);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, cloudTex);

      gl.uniform1f(uRot, rot);
      gl.uniform1f(uCloudRot, cRot);
      gl.uniform2f(uRes, canvas.width, canvas.height);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      animId = requestAnimationFrame(frame);
    }

    frame();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{ background: "transparent" }}
    />
  );
}
