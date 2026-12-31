import useMarker from "../hooks/useMarker";

/** One choice out of a few. The marker slides to the one that is picked. */
export default function FilterTabs({ label, options, value, onChange, className = "tabs" }) {
  const box = useMarker('[aria-pressed="true"]');
  return (
    <div ref={box} className={className} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`${className}__item`}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
          {option.count !== undefined && <span className={`${className}__count`}>({option.count})</span>}
        </button>
      ))}
    </div>
  );
}
