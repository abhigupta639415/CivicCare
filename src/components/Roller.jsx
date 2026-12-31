/** A road roller at work: it laps back and forth while something loads, and rests when there is nothing to do. */
export default function Roller({ isResting = false }) {
  return (
    <div className="roller" data-resting={isResting} aria-hidden="true">
      <svg className="roller__machine" viewBox="0 0 96 60">
        <path d="M34 14h26v24H34z" fill="none" stroke="var(--metal)" strokeWidth="3" />
        <path d="M30 11h34v4H30z" fill="var(--metal)" />
        <path d="M20 30h50l6 6v10H20z" fill="var(--paint)" />
        <path d="M20 30h50l2 2H20z" fill="#fff" opacity=".5" />
        <path d="M41 21a4 4 0 1 1 8 0v2h-8zM39 23h12l2 9H38z" fill="var(--art-blue)" />
        <path d="M72 38h12" stroke="var(--metal)" strokeWidth="4" />
        <g className="roller__wheel">
          <circle cx="28" cy="46" r="12" fill="#263237" />
          <circle cx="28" cy="46" r="5" fill="#c9d3d1" />
          <path d="M28 37v4M28 51v4M19 46h4M33 46h4" stroke="#c9d3d1" strokeWidth="1.6" />
        </g>
        <g className="roller__drum">
          <circle cx="80" cy="45" r="13" fill="var(--metal-light)" />
          <circle cx="80" cy="45" r="9" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" />
          <path d="M80 36v18M71 45h18" stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" />
        </g>
      </svg>
      <span className="road" />
    </div>
  );
}
