import { LazyMotion, MotionConfig, domMax } from "motion/react";

export const easeOut = [0.22, 1, 0.36, 1];
export const settle = { type: "spring", stiffness: 420, damping: 36 };

export const prefersReducedMotion = () =>
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/** One place for timing. People who ask their device for less motion get fades instead of moves. */
export default function MotionProvider({ children }) {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.35, ease: easeOut }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
