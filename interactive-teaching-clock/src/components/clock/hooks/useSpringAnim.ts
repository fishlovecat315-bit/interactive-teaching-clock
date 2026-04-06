import { animate } from 'framer-motion';

export function useSpringAnim() {
  function animateTo(from: number, to: number, onUpdate: (v: number) => void): void {
    animate(from, to, {
      type: 'spring',
      stiffness: 200,
      damping: 20,
      mass: 1,
      onUpdate,
    });
  }
  return { animateTo };
}
