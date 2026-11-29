"use client";

import { useEffect, useRef } from "react";

interface BlobOrb {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  colorLight: string;
  colorDark: string;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  v: number;
  tw: number;
  a: number;
  colorType: number;
}

export function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Fluid Orbs for liquid glass caustics
    const orbs: BlobOrb[] = [
      {
        x: 0.25,
        y: 0.2,
        radius: 340,
        vx: 0.00018,
        vy: 0.00014,
        colorLight: "rgba(217, 119, 6, 0.16)",
        colorDark: "rgba(246, 211, 101, 0.12)",
      },
      {
        x: 0.75,
        y: 0.35,
        radius: 400,
        vx: -0.00015,
        vy: 0.0002,
        colorLight: "rgba(14, 165, 233, 0.14)",
        colorDark: "rgba(56, 189, 248, 0.12)",
      },
      {
        x: 0.5,
        y: 0.8,
        radius: 380,
        vx: 0.00012,
        vy: -0.00018,
        colorLight: "rgba(147, 51, 234, 0.12)",
        colorDark: "rgba(168, 85, 247, 0.1)",
      },
    ];

    // Crystalline liquid bubble particles
    const particleCount = reduce ? 24 : 64;
    const particles: Particle[] = Array.from({ length: particleCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 2.2 + 0.6,
      v: Math.random() * 0.02 + 0.006,
      tw: Math.random() * Math.PI * 2,
      a: Math.random() * 0.55 + 0.15,
      colorType: Math.floor(Math.random() * 3), // 0: gold, 1: cyan, 2: prism white
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
    };
    resize();

    let frame = 0;
    let last = performance.now();

    const draw = (time: number) => {
      const dt = Math.min(34, time - last);
      last = time;
      const width = canvas.width;
      const height = canvas.height;
      const dpr = width / Math.max(window.innerWidth, 1);
      const isDark = document.documentElement.dataset.theme !== "light";

      ctx.clearRect(0, 0, width, height);

      // 1. Draw Liquid Viscous Ambient Orbs (Soft glass light refraction)
      orbs.forEach((orb, i) => {
        if (!reduce) {
          orb.x += Math.sin(time * 0.0004 + i * 2) * orb.vx * dt * 0.5;
          orb.y += Math.cos(time * 0.0003 + i * 1.5) * orb.vy * dt * 0.5;
        }

        const screenX = orb.x * width;
        const screenY = orb.y * height;
        const screenR = orb.radius * dpr;

        const grad = ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, screenR);
        const col = isDark ? orb.colorDark : orb.colorLight;
        grad.addColorStop(0, col);
        grad.addColorStop(0.6, col.replace(/[\d\.]+\)$/, "0.04)"));
        grad.addColorStop(1, "transparent");

        ctx.beginPath();
        ctx.fillStyle = grad;
        ctx.arc(screenX, screenY, screenR, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Draw Floating Liquid Luminescent Bubbles / Beads
      particles.forEach((p) => {
        if (!reduce) {
          p.y -= p.v * dt * 0.0018;
          p.x += Math.sin(time * 0.0003 + p.tw) * dt * 0.00003;
          if (p.y < -0.04) {
            p.y = 1.04;
            p.x = Math.random();
          }
        }

        const alpha = p.a * (reduce ? 0.8 : 0.6 + 0.4 * Math.sin(time * 0.0015 + p.tw));
        const px = p.x * width;
        const py = p.y * height;
        const pr = p.r * dpr;

        ctx.beginPath();
        if (p.colorType === 0) {
          // Warm gold liquid droplet
          ctx.fillStyle = isDark
            ? `rgba(246, 211, 101, ${alpha * 0.75})`
            : `rgba(217, 119, 6, ${alpha * 0.5})`;
        } else if (p.colorType === 1) {
          // Cyan liquid droplet
          ctx.fillStyle = isDark
            ? `rgba(56, 189, 248, ${alpha * 0.85})`
            : `rgba(14, 165, 233, ${alpha * 0.55})`;
        } else {
          // Crystalline liquid droplet with specular sparkle
          ctx.fillStyle = isDark
            ? `rgba(255, 255, 255, ${alpha * 0.9})`
            : `rgba(255, 255, 255, ${alpha * 0.8})`;
        }

        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();

        // Little glass specular lens reflection on bigger particles
        if (pr > 2.2 * dpr) {
          ctx.beginPath();
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.85})`;
          ctx.arc(px - pr * 0.35, py - pr * 0.35, pr * 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      if (!reduce) frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);

    const observer = new MutationObserver(() => {
      if (reduce) draw(performance.now());
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="liquid-ambient-canvas" aria-hidden="true" />;
}
