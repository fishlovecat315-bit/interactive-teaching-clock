import { animate } from 'framer-motion';

const INERTIA_FRICTION = 0.92;
const INERTIA_MIN_VELOCITY = 0.1;

export interface InertiaState {
  velocity: number;
  angle: number;
}

// 5.1 惯性滑动物理模型
export function startInertia(state: InertiaState, onUpdate: (angle: number) => void): void {
  let { velocity, angle } = state;
  function step() {
    velocity *= INERTIA_FRICTION;
    angle = (angle + velocity + 360) % 360;
    onUpdate(angle);
    if (Math.abs(velocity) > INERTIA_MIN_VELOCITY) {
      requestAnimationFrame(step);
    }
  }
  requestAnimationFrame(step);
}

// 5.2 Framer Motion spring 弹性动画封装
export function springToAngle(
  from: number,
  to: number,
  onUpdate: (v: number) => void
): void {
  animate(from, to, {
    type: 'spring',
    stiffness: 200,
    damping: 20,
    mass: 1,
    onUpdate,
  });
}
