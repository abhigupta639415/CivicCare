/** The CivicCare mark: a map pin with a tick, on a milestone. */
export default function BrandMark({ size = 36 }) {
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 40 44" fill="none" aria-hidden="true">
      <path d="M0 20C0 8 8 0 20 0s20 8 20 20v20a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4z" fill="#1d3fa8" />
      <path
        d="M20 8.5c-5.6 0-10 4.300-10 9.700C10 25 20 35 20 35s10-10 10-16.800c0-5.400-4.400-9.700-10-9.700z"
        fill="#fff"
      />
      <path
        className="brand__check"
        d="M15.500 18.300l3.200 3.200 6-6.200"
        stroke="#d11a57"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
