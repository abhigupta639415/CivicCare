// Original civic mark: location pin combined with a minimal checkmark.
// Deliberately does NOT resemble the State Emblem of India or any official seal.
export default function BrandMark({ size = 40 }) {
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
      <rect width="40" height="40" rx="6" fill="var(--primary)" />
      <path
        d="M20 7C14.48 7 10 11.41 10 16.85C10 23.62 20 33 20 33C20 33 30 23.62 30 16.85C30 11.41 25.52 7 20 7Z"
        fill="var(--primary-contrast)"
        fillOpacity="0.16"
        stroke="var(--primary-contrast)"
        strokeWidth="2"
      />
      <path
        d="M15.8 17.2L18.7 20.1L24.6 14.2"
        stroke="var(--primary-contrast)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="6" y="36" width="9.3" height="2" fill="#FF9933" rx="0.5" />
      <rect x="15.3" y="36" width="9.4" height="2" fill="#FFFFFF" />
      <rect x="24.7" y="36" width="9.3" height="2" fill="#138808" rx="0.5" />
    </svg>
  );
}
