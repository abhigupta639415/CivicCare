import { useId } from "react";
import * as m from "motion/react-m";
import { settle } from "./Motion";

/** One choice out of a few. The marker slides to whichever is picked. */
export default function FilterTabs({ label, options, value, onChange }) {
  const id = useId();
  return (
    <div className="tabs" role="group" aria-label={label}>
      {options.map((option) => {
        const isOn = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            className="tabs__item"
            aria-pressed={isOn}
            onClick={() => onChange(option.value)}
          >
            {isOn && <m.span layoutId={`tabs-${id}`} className="tabs__marker" transition={settle} />}
            <span className="tabs__text">{option.label}</span>
            {option.count !== undefined && <span className="tabs__count">{option.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
