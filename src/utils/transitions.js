import { flushSync } from "react-dom";

export const prefersReducedMotion = () =>
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

let latest = null;

/**
 * Changes the look of the whole screen in one smooth step, for example to dark colours. With `from`,
 * the new look spreads in a circle from that button; without it, the two looks fade into each other.
 * Browsers that cannot do this, and people who ask for less motion, simply get the new look.
 */
export function changeScreen(update, from) {
  if (!document.startViewTransition || prefersReducedMotion()) {
    update();
    return;
  }
  const root = document.documentElement;
  if (from) {
    const { left, top, width, height } = from.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    root.style.setProperty("--from-x", `${x}px`);
    root.style.setProperty("--from-y", `${y}px`);
    root.style.setProperty("--reach", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
  }
  root.dataset.changing = from ? "spread" : "fade";
  const change = document.startViewTransition(() => flushSync(update));
  latest = change;

  // While the look is changing, a picture of the page lies over it and catches every click. The next
  // click ends the change at once and is passed on to what lies below.
  const passOn = (event) => {
    if (event.target !== root) return;
    change.skipTransition();
    const below = document.elementFromPoint(event.clientX, event.clientY);
    below?.closest("input, textarea, select")?.focus();
    below?.click?.();
  };
  window.addEventListener("click", passOn);

  const done = () => {
    window.removeEventListener("click", passOn);
    if (latest === change) delete root.dataset.changing; // Otherwise a newer change needs it
  };
  change.finished.then(done, done);
}

const PRESSABLE =
  ".btn, .icon-btn, .account, .upvote, .tabs__item, .sign-in__modes button, .demo__roles button, .kinds button, .choice__box, .service, .nav a, .tabbar a, .display button, .add-photo";

/** A soft ripple from the point that was pressed, on everything that looks like a button. */
export function startRipples() {
  document.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || prefersReducedMotion()) return;
    // The input of a choice covers its box, so the box has to be looked for inside
    const target = event.target.closest?.(PRESSABLE) || event.target.closest?.(".choice")?.querySelector(".choice__box");
    if (!target || target.disabled) return;
    const { left, top, width, height } = target.getBoundingClientRect();
    const x = event.clientX - left;
    const y = event.clientY - top;
    const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.setAttribute("aria-hidden", "true");
    ripple.style.cssText = `--x:${x}px;--y:${y}px;--reach:${reach}px`;
    ripple.addEventListener("animationend", () => ripple.remove());
    target.append(ripple);
  });
}

/** Draws the eye to a field that was filled in for the reader. */
export function flash(element) {
  if (!element || prefersReducedMotion()) return;
  element.animate([{ backgroundColor: "var(--primary-100)" }, { backgroundColor: "var(--surface)" }], { duration: 700, easing: "ease-out" });
}
