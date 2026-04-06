'use client';
import { useRef, useCallback } from 'react';
import { startInertia } from '../../../lib/springPhysics';

interface DragOptions {
  onAngleChange: (angle: number) => void;
  onDragEnd?: (finalAngle: number, velocity: number) => void;
  disabled?: boolean;
}

function getAngleFromEvent(
  clientX: number,
  clientY: number,
  centerX: number,
  centerY: number
): number {
  const dx = clientX - centerX;
  const dy = clientY - centerY;
  let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
  if (angle < 0) angle += 360;
  return angle % 360;
}

export function useDrag({ onAngleChange, onDragEnd, disabled }: DragOptions) {
  const isDragging = useRef(false);
  const lastAngle = useRef(0);
  const lastTimestamp = useRef(0);
  const velocity = useRef(0);
  const centerX = useRef(0);
  const centerY = useRef(0);

  // ── Mouse ──────────────────────────────────────────────────
  const onMouseDown = useCallback(
    (e: React.MouseEvent<Element>) => {
      if (disabled) return;
      const rect = (e.currentTarget as Element).getBoundingClientRect();
      centerX.current = rect.left + rect.width / 2;
      centerY.current = rect.top + rect.height / 2;

      isDragging.current = true;
      lastAngle.current = getAngleFromEvent(e.clientX, e.clientY, centerX.current, centerY.current);
      lastTimestamp.current = performance.now();
      velocity.current = 0;

      const handleMouseMove = (ev: MouseEvent) => {
        if (!isDragging.current) return;
        const angle = getAngleFromEvent(ev.clientX, ev.clientY, centerX.current, centerY.current);
        const now = performance.now();
        const dt = now - lastTimestamp.current;
        if (dt > 0) {
          let delta = angle - lastAngle.current;
          // wrap delta to [-180, 180]
          if (delta > 180) delta -= 360;
          if (delta < -180) delta += 360;
          velocity.current = delta / dt * 16; // normalise to ~60fps frame
        }
        lastAngle.current = angle;
        lastTimestamp.current = performance.now();
        onAngleChange(angle);
      };

      const handleMouseUp = () => {
        if (!isDragging.current) return;
        isDragging.current = false;
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);

        const finalAngle = lastAngle.current;
        const finalVelocity = velocity.current;
        onDragEnd?.(finalAngle, finalVelocity);

        if (Math.abs(finalVelocity) > 0.1) {
          startInertia(
            { velocity: finalVelocity, angle: finalAngle },
            (a) => onAngleChange(a)
          );
        }
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    },
    [disabled, onAngleChange, onDragEnd]
  );

  // ── Touch ──────────────────────────────────────────────────
  const onTouchStart = useCallback(
    (e: React.TouchEvent<Element>) => {
      if (disabled) return;
      const rect = (e.currentTarget as Element).getBoundingClientRect();
      centerX.current = rect.left + rect.width / 2;
      centerY.current = rect.top + rect.height / 2;

      const touch = e.touches[0];
      isDragging.current = true;
      lastAngle.current = getAngleFromEvent(touch.clientX, touch.clientY, centerX.current, centerY.current);
      lastTimestamp.current = performance.now();
      velocity.current = 0;

      const handleTouchMove = (ev: TouchEvent) => {
        ev.preventDefault();
        if (!isDragging.current) return;
        const t = ev.touches[0];
        const angle = getAngleFromEvent(t.clientX, t.clientY, centerX.current, centerY.current);
        const now = performance.now();
        const dt = now - lastTimestamp.current;
        if (dt > 0) {
          let delta = angle - lastAngle.current;
          if (delta > 180) delta -= 360;
          if (delta < -180) delta += 360;
          velocity.current = delta / dt * 16;
        }
        lastAngle.current = angle;
        lastTimestamp.current = performance.now();
        onAngleChange(angle);
      };

      const handleTouchEnd = () => {
        if (!isDragging.current) return;
        isDragging.current = false;
        document.removeEventListener('touchmove', handleTouchMove);
        document.removeEventListener('touchend', handleTouchEnd);

        const finalAngle = lastAngle.current;
        const finalVelocity = velocity.current;
        onDragEnd?.(finalAngle, finalVelocity);

        if (Math.abs(finalVelocity) > 0.1) {
          startInertia(
            { velocity: finalVelocity, angle: finalAngle },
            (a) => onAngleChange(a)
          );
        }
      };

      document.addEventListener('touchmove', handleTouchMove, { passive: false });
      document.addEventListener('touchend', handleTouchEnd);
    },
    [disabled, onAngleChange, onDragEnd]
  );

  if (disabled) {
    return {
      onMouseDown: () => {},
      onTouchStart: () => {},
    };
  }

  return { onMouseDown, onTouchStart };
}
