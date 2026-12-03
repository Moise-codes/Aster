"use client";

import { useEffect, useRef } from "react";

import { CITIES, LAND, type City } from "@/features/marketing/data/land";
import { cn } from "@/lib/utils";

type Vec = [number, number, number];

const RAD = Math.PI / 180;

function toVec(lat: number, lon: number): Vec {
  const phi = lat * RAD;
  const lambda = lon * RAD;
  return [Math.cos(phi) * Math.sin(lambda), Math.sin(phi), Math.cos(phi) * Math.cos(lambda)];
}

function inRing(lon: number, lat: number, ring: [number, number][]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Land dots on an even grid: rows every `step` degrees, columns spaced by latitude so dots stay square. */
function buildLandDots(step: number): Vec[] {
  const dots: Vec[] = [];
  for (let lat = -84; lat <= 84; lat += step) {
    const count = Math.max(1, Math.round((360 / step) * Math.cos(lat * RAD)));
    for (let i = 0; i < count; i++) {
      const lon = -180 + (i / count) * 360;
      if (LAND.some((ring) => inRing(lon, lat, ring))) dots.push(toVec(lat, lon));
    }
  }
  return dots;
}

/** Great-circle path between two cities, lifted off the surface toward the middle. */
function buildArc(a: City, b: City, segments = 48): Vec[] {
  const va = toVec(a.lat, a.lon);
  const vb = toVec(b.lat, b.lon);
  const dot = Math.min(1, Math.max(-1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
  const omega = Math.acos(dot);
  const lift = 0.08 + omega * 0.12;
  const points: Vec[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const s = Math.sin(omega) || 1;
    const k1 = Math.sin((1 - t) * omega) / s;
    const k2 = Math.sin(t * omega) / s;
    const h = 1 + Math.sin(t * Math.PI) * lift;
    points.push([(k1 * va[0] + k2 * vb[0]) * h, (k1 * va[1] + k2 * vb[1]) * h, (k1 * va[2] + k2 * vb[2]) * h]);
  }
  return points;
}

function readColor(el: Element, name: string, fallback: string) {
  const value = getComputedStyle(el).getPropertyValue(name).trim();
  return value || fallback;
}

export function Globe({ className, focus = CITIES[0] }: { className?: string; focus?: City }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = buildLandDots(1.7);
    const home = CITIES.find((c) => c.home) ?? CITIES[0];
    const arcs = CITIES.filter((c) => !c.home).map((c, i) => ({ points: buildArc(home, c), offset: i * 0.137 }));
    const pins = CITIES.map((c) => ({ city: c, vec: toVec(c.lat, c.lon) }));

    let yaw = -focus.lon * RAD;
    const tilt = 0.32;
    let velocity = reduce ? 0 : 0.0014;
    let dragging = false;
    let lastX = 0;
    let frame = 0;
    let visible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;

    let colors = { dot: "", accent: "", fg: "", rim: "" };
    const refreshColors = () => {
      colors = {
        dot: readColor(canvas, "--foreground", "#eee"),
        accent: readColor(canvas, "--accent", "#f2c230"),
        fg: readColor(canvas, "--foreground", "#fff"),
        rim: readColor(canvas, "--accent-soft", "rgba(242,194,48,.12)"),
      };
    };
    refreshColors();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const project = (v: Vec, r: number, cx: number, cy: number) => {
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const x1 = v[0] * cosY + v[2] * sinY;
      const z1 = -v[0] * sinY + v[2] * cosY;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const y2 = v[1] * cosT - z1 * sinT;
      const z2 = v[1] * sinT + z1 * cosT;
      return { x: cx + x1 * r, y: cy - y2 * r, z: z2 };
    };

    const draw = (time: number) => {
      const r = Math.min(width, height) * 0.46;
      if (r < 4) return;
      const cx = width / 2;
      const cy = height / 2;
      ctx.clearRect(0, 0, width, height);

      // Atmosphere
      const glow = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.18);
      glow.addColorStop(0, "transparent");
      glow.addColorStop(0.35, colors.rim);
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Sphere outline
      ctx.globalAlpha = 0.18;
      ctx.strokeStyle = colors.fg;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Land
      ctx.fillStyle = colors.dot;
      const size = Math.max(1.4, r / 170);
      for (const d of dots) {
        const p = project(d, r, cx, cy);
        if (p.z <= 0.02) continue;
        ctx.globalAlpha = 0.08 + p.z * 0.5;
        ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
      }

      // Arcs with a travelling pulse
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = colors.accent;
      for (const arc of arcs) {
        const pts = arc.points.map((v) => project(v, r, cx, cy));
        if (pts[pts.length - 1].z < -0.15) continue;
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        let open = false;
        for (const p of pts) {
          if (p.z > 0) {
            if (open) ctx.lineTo(p.x, p.y);
            else ctx.moveTo(p.x, p.y);
            open = true;
          } else open = false;
        }
        ctx.stroke();

        const t = reduce ? 0.6 : ((time / 3200 + arc.offset) % 1);
        const head = pts[Math.floor(t * (pts.length - 1))];
        if (head.z > 0) {
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = colors.accent;
          ctx.beginPath();
          ctx.arc(head.x, head.y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Pins
      for (const { city, vec } of pins) {
        const p = project(vec, r, cx, cy);
        if (p.z <= 0) continue;
        const pulse = reduce ? 0.5 : (time / 1800 + (city.home ? 0 : city.lon / 90)) % 1;
        ctx.globalAlpha = (1 - pulse) * (city.home ? 0.8 : 0.45) * p.z;
        ctx.strokeStyle = colors.accent;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, (city.home ? 5 : 3) + pulse * (city.home ? 16 : 9), 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = Math.min(1, 0.4 + p.z);
        ctx.fillStyle = city.home ? colors.accent : colors.fg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, city.home ? 3.6 : 2, 0, Math.PI * 2);
        ctx.fill();

        if (city.home || p.z > 0.55) {
          ctx.globalAlpha = city.home ? 1 : (p.z - 0.55) * 2;
          ctx.fillStyle = city.home ? colors.accent : colors.dot;
          ctx.font = `${city.home ? 600 : 500} ${city.home ? 12 : 10.5}px ui-sans-serif, system-ui`;
          ctx.fillText(city.name, p.x + 8, p.y - 6);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (time: number) => {
      if (!dragging) {
        yaw += velocity;
        // Ease any fling back to the resting spin.
        velocity += ((reduce ? 0 : 0.0014) - velocity) * 0.02;
      }
      draw(time);
      if (visible) frame = requestAnimationFrame(loop);
    };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      yaw += dx * 0.005;
      velocity = dx * 0.0008;
    };
    const onUp = () => {
      dragging = false;
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    const ro = new ResizeObserver(() => {
      resize();
      if (!visible) draw(performance.now());
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      const next = entry.isIntersecting;
      if (next && !visible) frame = requestAnimationFrame(loop);
      visible = next;
    });
    io.observe(canvas);

    const themeObserver = new MutationObserver(refreshColors);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, [focus]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="A rotating globe with arcs from Kigali to cities around the world"
      className={cn("aspect-square w-full cursor-grab touch-pan-y active:cursor-grabbing", className)}
    />
  );
}
