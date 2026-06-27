import type { Transition } from 'framer-motion';

const ease = [0.4, 0, 0.2, 1] as [number, number, number, number];

export const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, ease } satisfies Transition,
};

export const staggerContainer = {
  animate: { transition: { staggerChildren: 0.07 } },
};

export const scaleIn = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: 0.25, ease } satisfies Transition,
};

export const slideFromLeft = {
  initial: { opacity: 0, x: -12 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.3, ease } satisfies Transition,
};

export const slideFromRight = {
  initial: { opacity: 0, x: 12 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.3, ease } satisfies Transition,
};

export const drawerSlide = {
  initial: { x: '100%' },
  animate: { x: 0 },
  exit: { x: '100%' },
  transition: { type: 'spring', damping: 28, stiffness: 300 } satisfies Transition,
};
