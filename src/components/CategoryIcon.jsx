import { getCategory } from "../utils/categories";

export default function CategoryIcon({ category, size = 20, strokeWidth = 1.9, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {getCategory(category).icon.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
