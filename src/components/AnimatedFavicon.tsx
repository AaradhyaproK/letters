"use client";

import { useEffect } from "react";

/**
 * Animates the browser tab favicon with a lively beating heart, expanding pulse
 * ring, orbiting gold shimmer, and rising stardust across all browsers.
 */
export function AnimatedFavicon() {
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }

    let step = 0;
    const totalFrames = 24;

    const drawHeart = (
      cx: number,
      cy: number,
      s: number,
      tilt = 0
    ) => {
      const cosA = Math.cos(tilt);
      const sinA = Math.sin(tilt);
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const t = (i / 72) * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(t), 3) * s;
        const y =
          -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          ) * s;
        const px = cx + (x * cosA - y * sinA);
        const py = cy + (x * sinA + y * cosA);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const drawFrame = () => {
      if (document.hidden) return;
      const u = step / totalFrames;
      const phase = u * Math.PI * 2;

      const beat =
        Math.pow(Math.max(0, Math.sin(phase)), 3) * 0.28 +
        Math.pow(Math.max(0, Math.sin(phase - 0.85)), 5) * 0.16;
      const scale = 1.25 + beat;
      const floatY = Math.sin(phase) * 2.2;
      const tilt = Math.sin(phase) * 0.1;

      ctx.clearRect(0, 0, 64, 64);

      // Burgundy badge + gold rim
      ctx.beginPath();
      ctx.roundRect(3, 3, 58, 58, 16);
      ctx.fillStyle = "#44101A";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(212, 175, 55, 0.85)";
      ctx.stroke();

      // Orbiting gold shimmer
      const ox = 32 + 25 * Math.cos(phase);
      const oy = 32 + 25 * Math.sin(phase);
      ctx.beginPath();
      ctx.arc(ox, oy, 3, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(253, 224, 71, 0.9)";
      ctx.fill();

      // Expanding pulse ring
      const ringAlpha = Math.max(0, 0.65 * (1 - u));
      drawHeart(32, 34 + floatY, 1.2 + u * 0.75, tilt * 0.5);
      ctx.lineWidth = 2;
      ctx.strokeStyle = `rgba(251, 113, 133, ${ringAlpha.toFixed(2)})`;
      ctx.stroke();

      // Rising golden stardust
      const particles: [number, number][] = [
        [15, 0],
        [49, 0.35],
        [22, 0.68],
      ];
      particles.forEach(([bx, offset], idx) => {
        const p = (u + offset) % 1;
        const sy = 54 - p * 42;
        const sx = bx + Math.sin(p * Math.PI * 2 + idx) * 2.5;
        const a = Math.sin(p * Math.PI) * 0.9;
        ctx.beginPath();
        ctx.arc(sx, sy, 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(253, 224, 71, ${a.toFixed(2)})`;
        ctx.fill();
      });

      // Main crimson heart + highlight
      drawHeart(32, 34 + floatY, scale, tilt);
      ctx.fillStyle = "#E11D48";
      ctx.fill();

      drawHeart(30.5, 32.5 + floatY, scale * 0.65, tilt);
      ctx.fillStyle = "rgba(251, 113, 133, 0.48)";
      ctx.fill();

      // Twinkling 4-point star
      const sr = 3 + 1.5 * Math.sin(phase * 2);
      ctx.strokeStyle = "rgba(253, 224, 71, 0.95)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(48 - sr, 15);
      ctx.lineTo(48 + sr, 15);
      ctx.moveTo(48, 15 - sr);
      ctx.lineTo(48, 15 + sr);
      ctx.stroke();

      if (link) {
        link.type = "image/png";
        link.href = canvas.toDataURL("image/png");
      }
      step = (step + 1) % totalFrames;
    };

    drawFrame();
    const timer = window.setInterval(drawFrame, 65);
    return () => window.clearInterval(timer);
  }, []);

  return null;
}
