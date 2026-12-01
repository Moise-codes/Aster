"use client";

import { useEffect, useRef } from "react";

type Point = { x: number; y: number; z: number };

// Simplified Natural Earth outlines. The globe uses these to place dots on
// land instead of scattering them across a featureless sphere.
const land = [
  [[-168, 64], [-150, 70], [-137, 60], [-130, 53], [-124, 48], [-124, 40], [-117, 32], [-108, 29], [-103, 22], [-97, 18], [-91, 18], [-86, 21], [-82, 25], [-80, 31], [-75, 35], [-70, 42], [-62, 47], [-57, 53], [-61, 59], [-72, 61], [-79, 68], [-92, 72], [-105, 72], [-116, 75], [-130, 71], [-145, 71], [-157, 67], [-168, 64]],
  [[-52, 60], [-45, 60], [-39, 66], [-40, 73], [-48, 82], [-58, 83], [-66, 78], [-62, 70], [-52, 60]],
  [[-81, 12], [-74, 10], [-67, 8], [-60, 5], [-52, 2], [-48, -5], [-50, -13], [-54, -22], [-58, -32], [-64, -42], [-69, -55], [-75, -49], [-77, -36], [-80, -20], [-81, -4], [-81, 12]],
  [[-11, 36], [-8, 44], [-10, 51], [-5, 56], [2, 59], [10, 58], [16, 63], [25, 69], [34, 71], [41, 67], [36, 60], [29, 56], [25, 51], [31, 46], [25, 40], [17, 37], [9, 37], [2, 42], [-5, 45], [-11, 36]],
  [[-17, 37], [-5, 35], [10, 37], [23, 33], [32, 30], [35, 20], [43, 11], [51, 11], [48, 2], [42, -9], [40, -17], [34, -25], [28, -34], [18, -35], [12, -28], [8, -18], [2, -9], [-4, 4], [-9, 13], [-15, 22], [-17, 31], [-17, 37]],
  [[29, 72], [43, 70], [55, 67], [68, 69], [79, 73], [95, 77], [112, 75], [127, 72], [139, 70], [153, 62], [165, 60], [179, 63], [170, 54], [158, 51], [148, 46], [142, 38], [131, 34], [123, 40], [115, 42], [107, 38], [100, 31], [91, 22], [84, 18], [77, 8], [72, 8], [68, 23], [61, 25], [56, 27], [51, 24], [44, 27], [39, 35], [33, 37], [28, 41], [35, 45], [40, 50], [34, 56], [29, 62], [29, 72]],
  [[112, -11], [119, -18], [128, -16], [136, -13], [144, -16], [153, -27], [151, -36], [145, -39], [137, -35], [130, -32], [123, -26], [115, -22], [112, -11]],
  [[-180, -72], [-150, -74], [-120, -73], [-90, -75], [-60, -73], [-30, -75], [0, -73], [30, -74], [60, -72], [90, -74], [120, -72], [150, -74], [180, -72], [180, -90], [-180, -90], [-180, -72]],
] as number[][][];

const locations = [
  { label: "Lagos", lat: 6.5244, lon: 3.3792 },
  { label: "London", lat: 51.5072, lon: -0.1276 },
  { label: "São Paulo", lat: -23.5505, lon: -46.6333 },
  { label: "Tokyo", lat: 35.6762, lon: 139.6503 },
];

const toPoint = (lat: number, lon: number): Point => {
  const phi = (lat * Math.PI) / 180;
  const lambda = (lon * Math.PI) / 180;
  return {
    x: Math.cos(phi) * Math.cos(lambda),
    y: Math.sin(phi),
    z: Math.cos(phi) * Math.sin(lambda),
  };
};

const isLand = (lon: number, lat: number) => {
  return land.some((polygon) => {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const [xi, yi] = polygon[i];
      const [xj, yj] = polygon[j];
      const intersects = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
      if (intersects) inside = !inside;
    }
    return inside;
  });
};

export const HeroGlobe = ({ className }: { className?: string }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots: Point[] = [];
    for (let lat = -78; lat <= 82; lat += 3.2) {
      const rowOffset = Math.abs(Math.round(lat / 3.2)) % 2 ? 1.6 : 0;
      for (let lon = -180 + rowOffset; lon <= 180; lon += 3.2) {
        if (isLand(lon, lat)) dots.push(toPoint(lat, lon));
      }
    }

    let width = 0;
    let height = 0;
    let frame = 0;
    let angle = 0.45;
    let previousTime = 0;
    let colors = { land: "#18221b", accent: "#128649", halo: "rgba(18,134,73,0.10)" };

    const readColors = () => {
      const styles = getComputedStyle(document.documentElement);
      colors = {
        land: styles.getPropertyValue("--foreground").trim() || "#18221b",
        accent: styles.getPropertyValue("--mint").trim() || "#128649",
        halo: styles.getPropertyValue("--hero-halo").trim() || "rgba(18,134,73,0.10)",
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      render();
    };

    const rotatePoint = (point: Point, cosA: number, sinA: number, cosT: number, sinT: number) => {
      const x = point.x * cosA + point.z * sinA;
      const z1 = -point.x * sinA + point.z * cosA;
      return { x, y: point.y * cosT - z1 * sinT, z: point.y * sinT + z1 * cosT };
    };

    const render = () => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.5;
      const radius = Math.min(width, height) * 0.35;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const tilt = 0.24;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      const atmosphere = ctx.createRadialGradient(cx, cy, radius * 0.68, cx, cy, radius * 1.55);
      atmosphere.addColorStop(0, colors.halo);
      atmosphere.addColorStop(1, "transparent");
      ctx.fillStyle = atmosphere;
      ctx.fillRect(0, 0, width, height);

      // A quiet sphere edge gives the map depth while keeping the surface clean.
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = colors.land;
      ctx.globalAlpha = 0.1;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // A soft moving terminator recreates the Framer globe's day/night split.
      const light = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
      light.addColorStop(0, "rgba(0,0,0,0.28)");
      light.addColorStop(0.46, "rgba(0,0,0,0.08)");
      light.addColorStop(0.72, "rgba(255,255,255,0.035)");
      light.addColorStop(1, "rgba(0,0,0,0.16)");
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = light;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

      for (const dot of dots) {
        const point = rotatePoint(dot, cosA, sinA, cosT, sinT);
        if (point.z <= 0) continue;
        const depth = (point.z + 1) * 0.5;
        ctx.beginPath();
        ctx.fillStyle = colors.land;
        ctx.globalAlpha = 0.2 + depth * 0.57;
        ctx.arc(cx + point.x * radius, cy + point.y * radius, 0.55 + depth * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const location of locations) {
        const point = rotatePoint(toPoint(location.lat, location.lon), cosA, sinA, cosT, sinT);
        if (point.z <= 0) continue;
        const x = cx + point.x * radius;
        const y = cy + point.y * radius;
        const depth = (point.z + 1) * 0.5;
        ctx.globalAlpha = 0.22 + depth * 0.35;
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fillStyle = colors.accent;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = colors.accent;
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    };

    const tick = (time: number) => {
      if (!previousTime) previousTime = time;
      const delta = Math.min(time - previousTime, 48);
      previousTime = time;
      angle += delta * 0.00012;
      render();
      frame = requestAnimationFrame(tick);
    };

    readColors();
    const themeObserver = new MutationObserver(() => {
      readColors();
      render();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();
    if (!reduceMotion) frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      themeObserver.disconnect();
      resizeObserver.disconnect();
    };
  }, []);

  return <div className={className}><canvas ref={canvasRef} className="size-full" aria-hidden="true" /></div>;
};
