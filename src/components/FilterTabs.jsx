/** One choice out of a few. */
export default function FilterTabs({ label, options, value, onChange, className = "tabs" }) {
  return (
    <div className={className} role="group" aria-label={label}>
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
