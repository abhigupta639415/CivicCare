import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";

/** A button with a panel under it. Closes on Escape, on a click elsewhere and when the page changes. */
export default function Popover({ button, children, onOpen }) {
  const [isOpen, setIsOpen] = useState(false);
  const wrap = useRef(null);
  const { pathname, search } = useLocation();

  useEffect(() => setIsOpen(false), [pathname, search]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onPointerDown = (event) => !wrap.current?.contains(event.target) && setIsOpen(false);
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      wrap.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  function toggle() {
    if (!isOpen) onOpen?.();
    setIsOpen(!isOpen);
  }

  return (
    <div className="pop" ref={wrap}>
      {button({ "aria-expanded": isOpen, onClick: toggle })}
      <AnimatePresence>
        {isOpen && (
          <m.div
            className="pop__panel"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            style={{ transformOrigin: "90% 0" }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18 }}
          >
            {children(() => setIsOpen(false))}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
