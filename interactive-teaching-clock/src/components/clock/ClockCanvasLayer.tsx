'use client';

import { useRef, useEffect, useCallback } from 'react';
import type { HandAngles, ClockTheme } from '../../types/index';

interface ClockCanvasLayerProps {
  angles: HandAngles;
  activeTheme: ClockTheme;
  showSecondHand: boolean;
}

function drawHand(
  ctx: CanvasRenderingContext2D,
  angleDeg: number,
  length: number,
  tailLength: number,
  width: number,
  color: string,
  cx: number,
  cy: number,
  shadow: boolean,
) {
  const rad = (angleDeg - 90) * (Math.PI / 180);
  const tipX = cx + Math.cos(rad) * length;
  const tipY = cy + Math.sin(rad) * length;
  const tailX = cx - Math.cos(rad) * tailLength;
  const tailY = cy - Math.sin(rad) * tailLength;

  if (shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 2;
  }

  ctx.beginPath();
  ctx.moveTo(tailX, tailY);
  ctx.lineTo(tipX, tipY);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Reset shadow
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

function renderFrame(
  ctx: CanvasRenderingContext2D,
  angles: HandAngles,
  theme: ClockTheme,
  showSecondHand: boolean,
  size: number,
) {
  const dpr = window.devicePixelRatio || 1;
  ctx.clearRect(0, 0, size * dpr, size * dpr);

  const scale = (size / 400) * dpr;
  ctx.save();
  ctx.scale(scale, scale);

  const cx = 200;
  const cy = 200;

  // Hour hand — tail 20px
  drawHand(ctx, angles.hourAngle, 100, 20, 8, theme.hourHand, cx, cy, true);
  // Minute hand — tail 25px
  drawHand(ctx, angles.minuteAngle, 135, 25, 5, theme.minuteHand, cx, cy, true);
  // Second hand — tail 30px, no shadow (too thin)
  if (showSecondHand) {
    drawHand(ctx, angles.secondAngle, 150, 30, 2, theme.secondHand, cx, cy, false);
  }

  // Center dot
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fillStyle = theme.accent;
  ctx.fill();

  ctx.restore();
}

export default function ClockCanvasLayer({ angles, activeTheme, showSecondHand }: ClockCanvasLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef<number>(400);
  const rafRef = useRef<number>(0);
  const anglesRef = useRef<HandAngles>(angles);
  const themeRef = useRef<ClockTheme>(activeTheme);
  const showSecondRef = useRef<boolean>(showSecondHand);

  anglesRef.current = angles;
  themeRef.current = activeTheme;
  showSecondRef.current = showSecondHand;

  const resizeCanvas = useCallback((size: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    sizeRef.current = size;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const size = Math.round(entry.contentRect.width);
      if (size > 0 && size !== sizeRef.current) {
        resizeCanvas(size);
      }
    });

    observer.observe(container);
    const initialSize = container.getBoundingClientRect().width;
    if (initialSize > 0) resizeCanvas(Math.round(initialSize));

    return () => observer.disconnect();
  }, [resizeCanvas]);

  useEffect(() => {
    const loop = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderFrame(ctx, anglesRef.current, themeRef.current, showSecondRef.current, sizeRef.current);
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div ref={containerRef} style={{ position: 'absolute', inset: 0 }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', top: 0, left: 0 }} />
    </div>
  );
}
