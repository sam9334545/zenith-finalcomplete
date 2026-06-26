"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

// ── Procedural texture builders (extracted and optimized from EarthCanvas) ──

function buildDayTexture(): HTMLCanvasElement {
  const W = 1024, H = 512;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;

  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0a192f");
  bg.addColorStop(0.5, "#0f2347");
  bg.addColorStop(1, "#071120");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  const land = (pts: [number, number][], fill: string) => {
    g.beginPath();
    pts.forEach(([x, y], i) => i === 0 ? g.moveTo(x, y) : g.lineTo(x, y));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };

  // North America
  land([
    [110,80],[90,100],[80,120],[70,145],[85,160],[105,175],[130,190],
    [145,180],[165,165],[175,150],[180,130],[195,115],[200,100],[210,85],
    [200,70],[180,60],[155,55],[135,60],[120,70]
  ], "#166534");

  // Central America
  land([
    [130,190],[140,200],[145,215],[155,220],[160,225],[155,210],[145,200],[135,195]
  ], "#15803d");

  // South America
  land([
    [160,225],[175,230],[190,250],[205,270],[215,295],[210,320],[200,345],
    [190,360],[175,365],[165,350],[155,330],[145,305],[140,280],[145,260],[150,240]
  ], "#14532d");

  // Europe
  land([
    [480,80],[470,90],[465,105],[470,115],[485,120],[500,125],[515,118],
    [530,112],[540,105],[545,95],[540,80],[525,72],[510,68],[495,72]
  ], "#166534");

  // Africa
  land([
    [480,145],[475,160],[470,180],[475,200],[480,225],[490,250],[500,270],
    [510,285],[520,290],[535,280],[545,260],[550,240],[555,220],[550,200],
    [540,180],[530,165],[520,150],[505,142],[490,140]
  ], "#854d0e");

  // Middle East / India
  land([
    [560,110],[570,120],[585,130],[600,140],[615,155],[625,170],[630,160],
    [625,145],[620,130],[615,118],[600,108],[585,100],[570,100]
  ], "#78350f");

  // Russia / Northern Asia
  land([
    [520,55],[540,50],[570,48],[610,45],[650,42],[700,40],[740,42],
    [770,50],[790,60],[800,72],[790,85],[770,90],[740,92],[710,88],
    [680,82],[650,78],[620,72],[590,68],[560,65],[540,62]
  ], "#14532d");

  // China / SE Asia
  land([
    [660,95],[680,100],[700,110],[720,120],[740,130],[755,140],[765,155],
    [758,160],[745,150],[730,140],[715,130],[700,122],[685,115],[670,105]
  ], "#166534");

  // Japan / Korea
  land([
    [780,85],[785,95],[790,108],[793,115],[790,120],[785,112],[780,100],[778,90]
  ], "#15803d");

  // Australia
  land([
    [740,260],[760,252],[785,250],[810,258],[825,270],[830,285],[822,300],
    [805,308],[785,305],[768,295],[755,282],[745,270]
  ], "#a16207");

  // Greenland
  land([
    [380,35],[395,28],[415,25],[435,30],[440,45],[430,58],[410,62],[390,55],[382,42]
  ], "#f8fafc");

  // Antarctica
  land([
    [0,480],[80,472],[160,468],[260,470],[380,475],[500,478],[620,475],
    [740,470],[860,472],[960,478],[1024,480],[1024,512],[0,512]
  ], "#f1f5f9");

  return c;
}

function buildNightTexture(): HTMLCanvasElement {
  const W = 1024, H = 512;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;

  g.fillStyle = "#010409";
  g.fillRect(0, 0, W, H);

  const cities: [number, number, number][] = [
    [200,100,1],[210,105,0.9],[215,98,0.8],[195,108,0.7],[220,112,0.6],
    [115,110,0.9],[120,118,0.7],[108,125,0.6],
    [160,105,0.6],[170,110,0.5],[175,115,0.5],
    [140,170,0.7],[148,178,0.5],
    [210,310,0.8],[200,320,0.7],[195,305,0.6],[220,295,0.5],
    [185,350,0.6],[178,355,0.5],
    [485,85,0.9],[490,80,0.7],
    [500,90,0.9],[510,88,0.85],[505,95,0.8],[515,92,0.7],[520,85,0.6],
    [505,108,0.7],[495,105,0.6],[480,105,0.6],
    [530,82,0.6],[540,78,0.5],[535,90,0.5],
    [555,108,0.6],[560,105,0.5],
    [575,135,0.5],[585,140,0.4],
    [620,155,0.9],[615,165,0.8],[628,170,0.7],[610,148,0.6],[635,160,0.6],
    [710,115,0.9],[720,120,0.85],[730,125,0.8],[725,110,0.7],[785,100,0.9],
    [790,108,0.8],[745,155,0.6],[750,160,0.5],[530,310,0.6],[810,285,0.7]
  ];

  cities.forEach(([x, y, br]) => {
    g.fillStyle = `rgba(254, 240, 138, ${br * 0.9})`;
    g.beginPath();
    g.arc(x, y, 1.8, 0, Math.PI * 2);
    g.fill();

    const rad = g.createRadialGradient(x, y, 0, x, y, 8 * br);
    rad.addColorStop(0, `rgba(234, 179, 8, ${0.35 * br})`);
    rad.addColorStop(1, "rgba(234, 179, 8, 0)");
    g.fillStyle = rad;
    g.beginPath();
    g.arc(x, y, 8 * br, 0, Math.PI * 2);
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
  ];

  systems.forEach(({ cx, cy, rx, ry }) => {
    const rad = g.createRadialGradient(cx, cy, 0, cx, cy, rx);
    rad.addColorStop(0, "rgba(255, 255, 255, 0.7)");
    rad.addColorStop(0.4, "rgba(255, 255, 255, 0.35)");
    rad.addColorStop(1, "rgba(255, 255, 255, 0)");
    g.fillStyle = rad;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0.15, 0, Math.PI * 2);
    g.fill();
  });

  return c;
}

// Custom Earth Shader code for Day/Night blending + atmospheric inner ring
const EarthShader = {
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vSunDirection;
    varying vec3 vViewPosition;
    
    uniform vec3 uSunPosition;

    void main() {
      vUv = uv;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vNormal = normalize(normalMatrix * normal);
      
      // Calculate light direction in view space
      vec4 sunViewPos = viewMatrix * vec4(uSunPosition, 1.0);
      vSunDirection = normalize(sunViewPos.xyz - mvPosition.xyz);
      
      vViewPosition = -mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vSunDirection;
    varying vec3 vViewPosition;

    uniform sampler2D uDayTex;
    uniform sampler2D uNightTex;
    uniform sampler2D uCloudTex;
    uniform float uCloudRot;

    void main() {
      vec3 normal = normalize(vNormal);
      vec3 lightDir = normalize(vSunDirection);
      vec3 viewDir = normalize(vViewPosition);

      // Spherical coordinate offset for rotating clouds
      vec2 cloudUv = vec2(fract(vUv.x + uCloudRot), vUv.y);

      vec3 dayColor = texture2D(uDayTex, vUv).rgb;
      vec3 nightColor = texture2D(uNightTex, vUv).rgb * 1.6;
      vec3 cloudColor = texture2D(uCloudTex, cloudUv).rgb;

      // Calculate light dot product
      float intensity = dot(normal, lightDir);
      
      // Specular ocean mask (approximate based on color g/b channels)
      float oceanMask = smoothstep(0.12, 0.04, dayColor.g - dayColor.b * 0.3);
      vec3 halfDir = normalize(lightDir + viewDir);
      float spec = pow(max(dot(normal, halfDir), 0.0), 32.0) * 0.4 * oceanMask;

      // Add clouds to day and night
      vec3 finalDay = mix(dayColor + vec3(spec), vec3(0.95, 0.97, 1.0), cloudColor.r * 0.65);
      vec3 finalNight = mix(nightColor, vec3(0.01, 0.02, 0.04), cloudColor.r * 0.5);

      // Day/Night terminator blending
      float blendFactor = smoothstep(-0.15, 0.15, intensity);
      vec3 finalColor = mix(finalNight, finalDay, blendFactor);

      // Atmospheric fresnel rim glow
      float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 4.0);
      vec3 atmosphereColor = vec3(0.3, 0.55, 0.95) * fresnel * 0.6 * (0.3 + 0.7 * blendFactor);
      
      gl_FragColor = vec4(finalColor + atmosphereColor, 1.0);
    }
  `
};

export function HeroEarth() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // ── Setup Scene, Camera, Renderer ───────────────────────────────────────
    const width = container.clientWidth;
    const height = container.clientHeight;
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    // FIX: Bring camera closer so globe fills ~75% of container (was 4.2)
    camera.position.set(0, 0, 3.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // ── Generate Procedural Textures ────────────────────────────────────────
    const dayCanvas = buildDayTexture();
    const nightCanvas = buildNightTexture();
    const cloudCanvas = buildCloudTexture();

    const dayTex = new THREE.CanvasTexture(dayCanvas);
    const nightTex = new THREE.CanvasTexture(nightCanvas);
    const cloudTex = new THREE.CanvasTexture(cloudCanvas);

    // ── Create Earth Mesh with custom Day/Night Shader ───────────────────────
    // ── Create Earth Group for responsive shifting ──────────────────────────
    const earthGroup = new THREE.Group();
    scene.add(earthGroup);

    // ── Create Earth Mesh with custom Day/Night Shader ───────────────────────
    const sphereGeo = new THREE.SphereGeometry(1.15, 64, 64);
    
    // Sun position represents light source orientation
    const sunPos = new THREE.Vector3(-3.0, 1.5, 3.5);

    const earthMat = new THREE.ShaderMaterial({
      uniforms: {
        uDayTex: { value: dayTex },
        uNightTex: { value: nightTex },
        uCloudTex: { value: cloudTex },
        uSunPosition: { value: sunPos },
        uCloudRot: { value: 0.0 }
      },
      vertexShader: EarthShader.vertexShader,
      fragmentShader: EarthShader.fragmentShader
    });

    const earthMesh = new THREE.Mesh(sphereGeo, earthMat);
    earthGroup.add(earthMesh);

    // ── Atmospheric Outer Glow Ring ─────────────────────────────────────────
    const glowGeo = new THREE.SphereGeometry(1.22, 32, 32);
    const glowMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.7 - dot(vNormal, vec3(0, 0, 1.0)), 2.5);
          gl_FragColor = vec4(0.3, 0.55, 0.95, intensity * 0.35);
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true
    });
    const glowMesh = new THREE.Mesh(glowGeo, glowMat);
    earthGroup.add(glowMesh);

    // ── ISS Orbit Path Ring ──────────────────────────────────────────────────
    // Inclined ISS orbit trajectory around Earth
    const orbitPoints = [];
    const segments = 120;
    const orbitRadius = 1.38;
    const inclinationRad = (51.64 * Math.PI) / 180; // ISS inclination

    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      const x = orbitRadius * Math.cos(theta);
      const y = orbitRadius * Math.sin(theta) * Math.sin(inclinationRad);
      const z = orbitRadius * Math.sin(theta) * Math.cos(inclinationRad);
      orbitPoints.push(new THREE.Vector3(x, y, z));
    }

    const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
    const orbitMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.55
    });
    const orbitLine = new THREE.Line(orbitGeo, orbitMat);
    earthGroup.add(orbitLine);

    // ── Glowing ISS Orbiter Model (Sphere with glow point) ──────────────────
    const issGeo = new THREE.SphereGeometry(0.035, 8, 8);
    const issMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const issMesh = new THREE.Mesh(issGeo, issMat);
    earthGroup.add(issMesh);

    // ── Tiny orbiting satellites paths (particles) ──────────────────────────
    const satCount = 45;
    const satGroup = new THREE.Group();
    const satData: { mesh: THREE.Mesh; speed: number; phase: number; axis: THREE.Vector3; dist: number }[] = [];

    const satGeo = new THREE.SphereGeometry(0.012, 4, 4);
    const satMat = new THREE.MeshBasicMaterial({ color: 0xeab308, transparent: true, opacity: 0.8 });

    for (let i = 0; i < satCount; i++) {
      const mesh = new THREE.Mesh(satGeo, satMat);
      satGroup.add(mesh);

      // Random orbit plane
      const axis = new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() - 0.5
      ).normalize();
      
      satData.push({
        mesh,
        speed: 0.005 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        axis,
        dist: 1.27 + Math.random() * 0.2
      });
    }
    earthGroup.add(satGroup);

    // ── Particle Starfield Background ───────────────────────────────────────
    const starsGeo = new THREE.BufferGeometry();
    const starsCount = 400;
    const starsPos = new Float32Array(starsCount * 3);

    for (let i = 0; i < starsCount * 3; i += 3) {
      // Random coordinates on a large outer sphere
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 12 + Math.random() * 8; // distance

      starsPos[i] = r * Math.sin(phi) * Math.cos(theta);
      starsPos[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      starsPos[i + 2] = r * Math.cos(phi);
    }

    starsGeo.setAttribute("position", new THREE.BufferAttribute(starsPos, 3));
    const starsMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.035,
      transparent: true,
      opacity: 0.75,
      sizeAttenuation: true
    });
    const starField = new THREE.Points(starsGeo, starsMat);
    scene.add(starField);

    // ── Mouse Drag interaction (rotate Earth manually) ──────────────────────
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;

    const handleMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;

      earthMesh.rotation.y += deltaX * 0.005;
      earthMesh.rotation.x += deltaY * 0.005;

      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const handleMouseUp = () => {
      isDragging = false;
    };

    container.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    // ── Animation Loop ──────────────────────────────────────────────────────
    let clock = new THREE.Clock();
    let cloudRot = 0.0;
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Earth self-rotation
      if (!isDragging) {
        earthMesh.rotation.y += 0.03 * delta;
      }

      // Clouds rotation
      cloudRot += 0.035 * delta;
      if (earthMat.uniforms["uCloudRot"]) {
        earthMat.uniforms["uCloudRot"].value = cloudRot;
      }

      // ISS orbit progression
      const issAngle = time * 0.4;
      issMesh.position.x = orbitRadius * Math.cos(issAngle);
      issMesh.position.y = orbitRadius * Math.sin(issAngle) * Math.sin(inclinationRad);
      issMesh.position.z = orbitRadius * Math.sin(issAngle) * Math.cos(inclinationRad);

      // Satellites orbital flight
      satData.forEach((sat) => {
        const theta = time * sat.speed * 8 + sat.phase;
        // Project onto its randomized orbital plane
        const u = new THREE.Vector3(1, 0, 0).projectOnPlane(sat.axis).normalize();
        const v = sat.axis.clone().cross(u).normalize();
        
        const pos = u.multiplyScalar(sat.dist * Math.cos(theta))
          .add(v.multiplyScalar(sat.dist * Math.sin(theta)));
        
        sat.mesh.position.copy(pos);
      });

      // Starfield subtle breathing
      starsMat.opacity = 0.5 + 0.25 * Math.sin(time * 0.8);

      renderer.render(scene, camera);
    };

    animate();

    // ── Resize handler ───────────────────────────────────────────────────────
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      const aspect = w / h;
      camera.aspect = aspect;

      // FIX: Keep globe centered (earthGroup.position.x = 0 always).
      // ISS panel is now in normal document flow below the globe — no X-shift needed.
      // Adjust camera Z only for very tall/narrow containers (portrait mobile).
      if (aspect < 0.85) {
        // Portrait: pull camera back so full sphere + orbit stays in frame
        camera.position.z = 3.8 * (0.85 / aspect) * 0.8;
      } else {
        camera.position.z = 3.8;
      }
      camera.updateProjectionMatrix();

      // Globe always centered — no lateral shift
      earthGroup.position.x = 0;
      earthGroup.position.y = 0;

      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);
    handleResize(); // Initialize settings immediately on load

    // ── Clean up resources ───────────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      container.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      dayTex.dispose();
      nightTex.dispose();
      cloudTex.dispose();
      sphereGeo.dispose();
      earthMat.dispose();
      glowGeo.dispose();
      glowMat.dispose();
      orbitGeo.dispose();
      orbitMat.dispose();
      issGeo.dispose();
      issMat.dispose();
      satGeo.dispose();
      satMat.dispose();
      starsGeo.dispose();
      starsMat.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full cursor-grab active:cursor-grabbing"
      style={{ background: "transparent" }}
    />
  );
}
