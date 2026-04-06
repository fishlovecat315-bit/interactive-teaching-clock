import { snapToMinute } from '../../../lib/snapLogic';
import { useSpringAnim } from './useSpringAnim';

export function useSnap(snapEnabled: boolean) {
  const { animateTo } = useSpringAnim();

  function applySnap(currentAngle: number, onUpdate: (angle: number) => void): void {
    if (!snapEnabled) {
      onUpdate(currentAngle);
      return;
    }
    const snapped = snapToMinute(currentAngle);
    if (Math.abs(snapped - currentAngle) < 0.01) {
      onUpdate(snapped);
    } else {
      animateTo(currentAngle, snapped, onUpdate);
    }
  }

  return { applySnap };
}
