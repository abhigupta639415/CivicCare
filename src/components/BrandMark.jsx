// Original CivicCare mark: minimal location pin + checkmark in deep teal / warm amber.
export default function BrandMark({ size = 36, inverted = false }) {
  const bg = inverted ? "rgba(255,255,255,0.12)" : "var(--primary-700)";
  const stroke = inverted ? "#FFFFFF" : "var(--primary-on)";
  const check = inverted ? "var(--accent)" : "var(--primary-on)";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="brand-mark-svg"
    >
      <rect width="40" height="40" rx="8" fill={bg} />
      <path
        d="M20 8C14.7 8 10.5 12.1 10.5 17.3C10.5 23.7 20 32.5 20 32.5C20 32.5 29.5 23.7 29.5 17.3C29.5 12.1 25.3 8 20 8Z"
        stroke={stroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M16 17.5L18.8 20.3L24.5 14.6"
        stroke={check}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
