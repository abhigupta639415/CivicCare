import { useLayoutEffect, useRef } from "react";

/**
 * One marker that slides to whichever item is current, instead of one on each item. The box gets the
 * place and size of the current item as --mark-x, --mark-y, --mark-w and --mark-h; the styles draw it.
 */
export default function useMarker(selector) {
  const box = useRef(null);

  // Without a list of dependencies: the current item can change with every render
  useLayoutEffect(() => {
    const node = box.current;
    if (!node) return undefined;

    const place = () => {
      const item = node.querySelector(selector);
      node.dataset.marked = Boolean(item);
      if (!item) {
        delete node.dataset.slides;
        return;
      }
      node.style.setProperty("--mark-x", `${item.offsetLeft}px`);
      node.style.setProperty("--mark-y", `${item.offsetTop}px`);
      node.style.setProperty("--mark-w", `${item.offsetWidth}px`);
      node.style.setProperty("--mark-h", `${item.offsetHeight}px`);
    };
    place();
    // The first time it is simply there; after that it slides
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => (node.dataset.slides = "true")));
    const watcher = new ResizeObserver(place);
    [node, ...node.children].forEach((child) => watcher.observe(child));
    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
    };
  });

  return box;
}
