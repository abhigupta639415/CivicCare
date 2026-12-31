import { LazyMotion, MotionConfig, domAnimation } from "motion/react";

export const prefersReducedMotion = () =>
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/** One pace for everything that opens or closes. People who ask for less motion get plain fades. */
export default function MotionProvider({ children }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.22, ease: "easeOut" }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
