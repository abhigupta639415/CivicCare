import { useEffect, useState } from "react";
import { prefersReducedMotion } from "./Motion";

/** Counts up to a number once, so the figure on a stone seems to be painted as the stone lands. */
function CountUp({ value, delay = 0 }) {
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? value : 0));

  useEffect(() => {
    if (prefersReducedMotion() || !value) {
      setShown(value);
      return undefined;
    }
    let frame;
    const start = performance.now() + delay;
    const step = (now) => {
      const done = Math.min(1, Math.max(0, (now - start) / 700));
      setShown(Math.round(value * (1 - (1 - done) ** 3)));
      if (done < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, delay]);

  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{value}</span>
    </>
  );
}

/** A roadside milestone: a painted cap for the kind, black figures on white for the amount. */
export default function Milestone({ color, value, unit, icon: Icon, size = "md", countDelay, className = "" }) {
  return (
    <span className={`stone stone--${size} ${className}`} style={{ "--cap": color }}>
      <span className="stone__cap">{Icon && <Icon size={size === "lg" ? 20 : 14} strokeWidth={2.25} aria-hidden="true" />}</span>
      {value !== undefined && (
        <span className="stone__value">
          {countDelay === undefined ? value : <CountUp value={value} delay={countDelay} />}
        </span>
      )}
      {unit && <span className="stone__unit">{unit}</span>}
    </span>
  );
}

/** Figures for a page, standing in a row along the road. */
export function MilestoneRow({ items, label }) {
  return (
    <div className="stone-row" style={{ "--count": items.length }} role="group" aria-label={label}>
      {items.map((item, index) => (
        <div className="stone-row__slot" key={item.label} style={{ "--i": index }}>
          <Milestone
            size="lg"
            color={item.color}
            icon={item.icon}
            value={item.value}
            unit={item.label}
            countDelay={250 + index * 90}
          />
        </div>
      ))}
      <div className="road" aria-hidden="true" />
    </div>
  );
}
