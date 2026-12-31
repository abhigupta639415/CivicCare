import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../utils/transitions";

/** Parts marked `data-reveal` fade in once, when they first scroll into view. */
export default function useReveal() {
  const box = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !window.IntersectionObserver) return undefined;
    const watcher = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          target.dataset.reveal = "seen";
          watcher.unobserve(target);
        }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    box.current.querySelectorAll("[data-reveal]").forEach((part) => {
      part.dataset.reveal = "waiting";
      watcher.observe(part);
    });
    return () => watcher.disconnect();
  }, []);

  return box;
}
