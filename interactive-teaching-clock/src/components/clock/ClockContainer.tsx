'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { useClockStore } from '../../stores/clockStore';
import { useStyleStore } from '../../stores/styleStore';
import { useStopwatchStore } from '../../stores/stopwatchStore';
import type { StopwatchData } from '../../types/index';
import { useUIStore } from '../../stores/uiStore';
import { useSnap } from './hooks/useSnap';
import ClockSVGLayer from './ClockSVGLayer';
import ClockCanvasLayer from './ClockCanvasLayer';

function useFullscreenClockSize(isFullscreen: boolean) {
  const [size, setSize] = useState<number | null>(null);

  useEffect(() => {
    if (!isFullscreen) {
      setSize(null);
      return;
    }

    const calculate = () => {
      const padding = 32;
      const available = Math.min(window.innerWidth, window.innerHeight) - padding * 2;
      setSize(Math.max(available, 200));
    };

    calculate();

    let debounceTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(calculate, 200);
    };

    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      clearTimeout(debounceTimer);
    };
  }, [isFullscreen]);

  return size;
}

/** Returns angle in degrees [0, 360) from clock center to pointer */
function getAngle(clientX: number, clientY: number, cx: number, cy: number): number {
  const dx = clientX - cx;
  const dy = clientY - cy;
  let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
  if (angle < 0) angle += 360;
  return angle % 360;
}

/**
 * Determine which hand is closest to the pointer angle.
 * Returns 'hour' | 'minute' | 'second'
 */
function closestHand(
  pointerAngle: number,
  hourAngle: number,
  minuteAngle: number,
  secondAngle: number,
  showSecond: boolean,
): 'hour' | 'minute' | 'second' {
  const diff = (a: number, b: number) => {
    const d = Math.abs(a - b) % 360;
    return d > 180 ? 360 - d : d;
  };
  const dHour = diff(pointerAngle, hourAngle);
  const dMinute = diff(pointerAngle, minuteAngle);
  const dSecond = showSecond ? diff(pointerAngle, secondAngle) : Infinity;

  if (dHour <= dMinute && dHour <= dSecond) return 'hour';
  if (dSecond <= dMinute) return 'second';
  return 'minute';
}

export default function ClockContainer() {
  const { time, angles, mode, teachingMode, snapEnabled, startTime, setAngle, setTime, setMode } = useClockStore();
  const { config, activeTheme } = useStyleStore();
  const stopwatchData = useStopwatchStore((s: { data: StopwatchData }) => s.data);
  const { isFullscreen, initFullscreenListener } = useUIStore();

  const realtimeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const cleanup = initFullscreenListener();
    return cleanup;
  }, [initFullscreenListener]);

  const fullscreenSize = useFullscreenClockSize(isFullscreen);

  // ── Real Time mode ──────────────────────────────────────────
  useEffect(() => {
    if (mode === 'realtime') {
      const sync = () => {
        try {
          const now = new Date();
          const t = { hours: now.getHours() % 12, minutes: now.getMinutes(), seconds: now.getSeconds() };
          setTime(t);
        } catch {
          setMode('manual');
        }
      };
      sync();
      realtimeIntervalRef.current = setInterval(sync, 1000);
    } else {
      if (realtimeIntervalRef.current) {
        clearInterval(realtimeIntervalRef.current);
        realtimeIntervalRef.current = null;
      }
    }
    return () => {
      if (realtimeIntervalRef.current) clearInterval(realtimeIntervalRef.current);
    };
  }, [mode, setTime, setMode]);

  // ── Auto Play mode — removed ───────────────────────────────

  // ── Drag handling ───────────────────────────────────────────
  const isDragDisabled = mode === 'realtime';
  const { applySnap } = useSnap(snapEnabled);

  const draggingHand = useRef<'hour' | 'minute' | 'second' | null>(null);
  const centerX = useRef(0);
  const centerY = useRef(0);

  const onPointerDown = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (isDragDisabled) return;

      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      const rect = (e.currentTarget as Element).getBoundingClientRect();
      centerX.current = rect.left + rect.width / 2;
      centerY.current = rect.top + rect.height / 2;

      const pointerAngle = getAngle(clientX, clientY, centerX.current, centerY.current);
      const { angles: a } = useClockStore.getState();
      draggingHand.current = closestHand(
        pointerAngle,
        a.hourAngle,
        a.minuteAngle,
        a.secondAngle,
        config.showSecondHand,
      );

      const handleMove = (ev: MouseEvent | TouchEvent) => {
        const cx2 = 'touches' in ev ? (ev as TouchEvent).touches[0].clientX : (ev as MouseEvent).clientX;
        const cy2 = 'touches' in ev ? (ev as TouchEvent).touches[0].clientY : (ev as MouseEvent).clientY;
        const angle = getAngle(cx2, cy2, centerX.current, centerY.current);
        if (draggingHand.current) setAngle(draggingHand.current, angle);
      };

      const handleUp = () => {
        if (draggingHand.current === 'minute') {
          const currentAngle = useClockStore.getState().angles.minuteAngle;
          applySnap(currentAngle, (snapped) => setAngle('minute', snapped));
        }
        draggingHand.current = null;
        document.removeEventListener('mousemove', handleMove);
        document.removeEventListener('mouseup', handleUp);
        document.removeEventListener('touchmove', handleMove);
        document.removeEventListener('touchend', handleUp);
      };

      document.addEventListener('mousemove', handleMove);
      document.addEventListener('mouseup', handleUp);
      document.addEventListener('touchmove', handleMove, { passive: false });
      document.addEventListener('touchend', handleUp);
    },
    [isDragDisabled, setAngle, applySnap, config.showSecondHand],
  );

  const clockStyle = isFullscreen && fullscreenSize !== null
    ? { width: `${fullscreenSize}px`, height: `${fullscreenSize}px` }
    : { width: '100%', maxWidth: '800px', aspectRatio: '1' as const };

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex items-center justify-center bg-black'
          : 'flex flex-col items-center w-full'
      }
    >
      <div
        className="relative"
        style={clockStyle}
        onMouseDown={onPointerDown}
        onTouchStart={onPointerDown}
      >
        {/* SVG layer — dial, ticks, numbers, teaching overlays */}
        <div className="absolute inset-0" style={{ zIndex: 1 }}>
          <ClockSVGLayer
            angles={angles}
            activeTheme={activeTheme}
            config={config}
            teachingMode={teachingMode}
            stopwatchData={stopwatchData}
            startTime={startTime}
            currentTime={time}
          />
        </div>

        {/* Canvas layer — animated hands */}
        <div className="absolute inset-0" style={{ zIndex: 2 }}>
          <ClockCanvasLayer
            angles={angles}
            activeTheme={activeTheme}
            showSecondHand={config.showSecondHand}
          />
        </div>
      </div>
    </div>
  );
}
