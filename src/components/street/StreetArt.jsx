import { memo } from "react";

// A street in cross-section: homes and shops above, pipe and drain below. The middle 1000 units hold
// everything that can break; the drawing runs on to the right and downwards so it fills any screen.
// What is broken or fixed is set by data attributes on a parent and styled in styles/street.css.

const LEFT = -60;
const WIDTH = 4260;

function Window({ x, y, w = 38, h = 44 }) {
  return (
    <g>
      <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} fill="var(--trim)" />
      <rect x={x} y={y} width={w} height={h} fill="var(--window-lit)" className="art-window" />
      <path d={`M${x + w / 3} ${y}v${h}M${x + (2 * w) / 3} ${y}v${h}M${x} ${y + h / 2}h${w}`} stroke="var(--trim)" strokeWidth="2" />
      <rect x={x - 7} y={y + h + 4} width={w + 14} height="4" fill="var(--trim)" />
    </g>
  );
}

function House({ x, top, w, wall, children }) {
  return (
    <g>
      <rect x={x} y={top} width={w} height={360 - top} fill={wall} />
      <rect x={x + w - 16} y={top} width="16" height={360 - top} fill="var(--wall-shade)" />
      <rect x={x - 6} y={top - 8} width={w + 12} height="11" fill="var(--trim)" />
      {children}
    </g>
  );
}

/** The black rooftop tank found on nearly every house here. */
function Tank({ x, y }) {
  return (
    <g>
      <path d={`M${x + 4} ${y + 34}v10M${x + 40} ${y + 34}v10`} stroke="var(--metal)" strokeWidth="4" />
      <path d={`M${x} ${y + 8}q22-12 44 0v28h-44z`} fill="#20292c" />
      <path d={`M${x} ${y + 16}h44M${x} ${y + 25}h44`} stroke="#4a575b" strokeWidth="2" />
      <rect x={x + 16} y={y - 3} width="12" height="6" rx="2" fill="#20292c" />
    </g>
  );
}

function Tree({ x, scale = 1 }) {
  return (
    <g transform={`translate(${x} 360) scale(${scale})`}>
      <path d="M-7 0c3-40 0-66-4-92h20c-4 28-4 54 3 92z" fill="var(--trunk)" />
      <path d="M2-70l26-30M-2-62l-24-26" stroke="var(--trunk)" strokeWidth="6" strokeLinecap="round" />
      <g className="art-canopy">
        <circle cx="-34" cy="-112" r="36" fill="var(--leaf-deep)" />
        <circle cx="36" cy="-118" r="38" fill="var(--leaf-deep)" />
        <circle cx="0" cy="-146" r="44" fill="var(--leaf)" />
        <circle cx="-22" cy="-122" r="30" fill="var(--leaf)" />
        <circle cx="26" cy="-114" r="26" fill="var(--leaf)" />
      </g>
    </g>
  );
}

const DROPS = [-46, -30, -16, -5, 6, 18, 32, 48];
const BAGS = [
  { d: "M0 0q-3-20 12-24l3-6 5 6q15 4 12 24z", x: 197, y: 360, fill: "#2b3236" },
  { d: "M0 0q-2-16 10-19l3-5 4 5q12 3 10 19z", x: 288, y: 360, fill: "#e8e4d6" },
  { d: "M0 0q-2-15 9-18l3-5 4 5q11 3 9 18z", x: 224, y: 306, fill: "#c9483a" },
  { d: "M0 0q-2-15 9-18l3-5 4 5q11 3 9 18z", x: 246, y: 303, fill: "#2b3236" },
  { d: "M0 0q-2-13 8-16l3-4 3 4q10 3 8 16z", x: 311, y: 360, fill: "#3d79a8" },
];

function StreetArt() {
  return (
    <svg className="street__art" viewBox="0 0 1000 620" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="kerb" width="64" height="12" patternUnits="userSpaceOnUse" y="348">
          <rect width="64" height="12" fill="#1f292d" />
          <rect width="32" height="12" fill="var(--paint)" />
        </pattern>
        <pattern id="gravel" width="46" height="20" patternUnits="userSpaceOnUse" y="386">
          <rect width="46" height="20" fill="var(--gravel)" />
          <path d="M3 6l7-3 6 4-3 6-8 0zM20 12l6-5 8 2 1 6-8 3zM36 4l6-2 3 5-5 3z" fill="#fff" opacity=".16" />
          <path d="M12 16l5-2 4 3zM29 3l5 1-2 3z" fill="#000" opacity=".16" />
        </pattern>
        <pattern id="flecks" width="190" height="120" patternUnits="userSpaceOnUse">
          <path d="M20 18l9-4 7 5-4 7-10-1zM84 62l12-3 6 6-7 6-10-2zM150 26l7-3 5 4-4 5-7-1zM44 92l8-3 5 5-5 4zM128 96l10-2 4 5-8 4z" fill="var(--soil-fleck)" />
        </pattern>
        {/* Comb-cut triangles and dots, after the painted mud walls of Jharkhand's villages */}
        <pattern id="mural" width="30" height="30" patternUnits="userSpaceOnUse" y="330">
          <rect width="30" height="30" fill="#8d3f2b" />
          <path d="M0 26L7.5 9 15 26zM15 26l7.5-17L30 26z" fill="#f6ead2" />
          <path d="M4.5 26l3-7 3 7zM19.5 26l3-7 3 7z" fill="#2b1a14" />
          <path d="M0 4h30" stroke="#f6ead2" strokeWidth="2" strokeDasharray="3 4.5" />
        </pattern>
        <linearGradient id="cone" x2="0" y2="1">
          <stop stopColor="#ffe08a" stopOpacity="1" />
          <stop offset="1" stopColor="#ffe08a" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="pipe" x2="0" y2="1">
          <stop stopColor="var(--pipe-light)" />
          <stop offset=".35" stopColor="var(--pipe)" />
          <stop offset="1" stopColor="var(--pipe)" />
        </linearGradient>
      </defs>

      {/* Sky at night */}
      <g className="art-stars" fill="#fff">
        {[[60, 20], [150, -60], [250, 40], [330, -110], [470, -30], [560, 60], [640, -90], [730, 10], [820, -50], [930, 40], [1060, -80], [1180, 0], [1320, -120], [1460, -30], [1600, -90], [-90, -20], [-230, -100], [-360, 20]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r={x % 4 ? 1.6 : 2.4} />
        ))}
      </g>

      {/* The hills around the plateau */}
      <path d={`M${LEFT} 222L40 214s240 40 400 52 230-52 420-60 280 60 470 62 260-84 480-74 330 80 690 34 330-60 560-30 340 60 640 20 280-40 500 0V362H${LEFT}z`} fill="var(--hill-far)" />
      <path d={`M-340 318c180 28 300-34 520-30s340 36 560 24 320-40 560-26 420 32 1200-10 500-44 900 4 500 20 800-6V362H-340z`} fill="var(--hill-near)" />

      {/* Homes and shops */}
      <Tree x={-44} scale={0.92} />

      <House x={24} top={150} w={172} wall="var(--wall-a)">
        <Tank x={44} y={98} />
        <Window x={48} y={176} />
        <rect x="124" y="170" width="38" height="78" fill="var(--art-blue)" />
        <path d="M128 176h30v34h-30z" fill="var(--window-lit)" className="art-window" />
        <rect x="16" y="246" width="188" height="9" fill="var(--trim)" />
        <path d="M112 246v-30h64v30M120 216v30M128 216v30M136 216v30M144 216v30M152 216v30M160 216v30M168 216v30" stroke="var(--metal)" strokeWidth="2.5" fill="none" />
        <Window x={48} y={272} h={38} />
        <rect x="24" y="330" width="172" height="30" fill="url(#mural)" />
        <rect x="124" y="280" width="42" height="80" fill="#4a3328" />
        <path d="M130 288h13v30h-13zM147 288h13v30h-13zM130 324h13v30h-13zM147 324h13v30h-13z" fill="#64483a" />
      </House>

      {/* Bougainvillea over the wall */}
      <g>
        <path d="M168 150q34-26 44 10t-8 62q-10 26-26 22t-6-34q10-30-4-60z" fill="var(--leaf-deep)" />
        <g className="art-canopy" fill="#d11a57">
          {[[180, 148, 9], [196, 144, 10], [208, 158, 9], [192, 162, 8], [206, 178, 10], [190, 184, 8], [202, 200, 9], [186, 208, 8], [196, 222, 8], [180, 232, 7], [172, 160, 7]].map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
          ))}
        </g>
        <path d="M184 146l4 3M200 156l4 2M198 180l4 3M190 206l4 2" stroke="#ffc4d8" strokeWidth="3" strokeLinecap="round" />
      </g>

      <House x={474} top={172} w={168} wall="var(--wall-c)">
        <Window x={500} y={198} w={32} h={38} /> <Window x={556} y={198} w={32} h={38} />
        <path d="M486 164V132M634 164V132" stroke="var(--metal)" strokeWidth="3" />
        <path d="M486 136q74 12 148 0" stroke="var(--trim)" strokeWidth="1.5" fill="none" />
        <g className="art-washing">
          <path d="M502 139h20v26l-5-3-5 3-5-3-5 3z" fill="#f2efe4" />
          <path d="M534 141h24v20h-24z" fill="#3d79a8" />
          <path d="M570 141h14v30h-14z" fill="#c9483a" />
          <path d="M594 140h22v18h-22z" fill="var(--paint)" />
        </g>
      </House>

      {/* The corner shop */}
      <g>
        <rect x="414" y="236" width="184" height="124" fill="var(--wall-d)" />
        <rect x="428" y="286" width="156" height="46" fill="#2a2320" />
        <rect x="428" y="286" width="156" height="46" fill="var(--window-lit)" opacity=".3" className="art-window" />
        {["#c9483a", "#ffc420", "#4f8b62", "#3d79a8", "#e8e4d6", "#d98236", "#8b5a9c"].map((fill, i) => (
          <rect key={fill} x={436 + i * 21} y={304 - (i % 3) * 3} width="14" height={18 + (i % 3) * 3} rx="1.5" fill={fill} />
        ))}
        <rect x="418" y="322" width="176" height="38" fill="var(--wall-b)" />
        <rect x="418" y="322" width="176" height="5" fill="var(--trim)" />
        <rect x="408" y="232" width="196" height="28" rx="2" fill="var(--art-blue)" className="art-sign" />
        <text x="506" y="253" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff" style={{ fontFamily: "var(--font-system)" }}>
          किराना
        </text>
        <g>
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M${410 + i * 24} 260h24v22q-12 9-24 0z`} fill={i % 2 ? "#fbf7ea" : "#c9483a"} />
          ))}
        </g>
      </g>

      <Tree x={905} scale={1.08} />
      <House x={985} top={186} w={190} wall="var(--wall-d)">
        <Tank x={1100} y={134} />
        <Window x={1012} y={212} /> <Window x={1086} y={212} />
        <Window x={1012} y={290} h={34} /> <rect x="1092" y="286" width="42" height="74" fill="var(--art-blue)" />
      </House>
      <g id="row">
        <House x={1200} top={110} w={210} wall="var(--wall-b)">
          {[136, 212, 288].map((y) => (
            <g key={y}>
              <Window x={1226} y={y} h={40} /> <Window x={1286} y={y} h={40} /> <Window x={1346} y={y} h={40} />
            </g>
          ))}
        </House>
        <Tree x={1470} scale={1.15} />
        <House x={1540} top={176} w={200} wall="var(--wall-a)">
          <Window x={1566} y={202} /> <Window x={1646} y={202} /> <Window x={1566} y={286} h={36} />
          <rect x="1650" y="284" width="42" height="76" fill="#5d3b2e" />
        </House>
        <House x={1775} top={140} w={190} wall="var(--wall-c)">
          <Window x={1800} y={168} /> <Window x={1880} y={168} /> <Window x={1800} y={250} /> <Window x={1880} y={250} />
        </House>
        <Tree x={2040} scale={1.1} />
        <g transform="translate(2705 0)">
          <House x={-540} top={206} w={200} wall="var(--wall-b)">
            <Window x={-510} y={232} /> <Window x={-430} y={232} />
            <rect x={-420} y="292" width="40" height="68" fill="var(--art-blue)" />
            <Window x={-510} y={300} h={34} />
          </House>
          <House x={-290} top={150} w={190} wall="var(--wall-c)">
            <Tank x={-190} y={98} />
            <Window x={-262} y={178} /> <Window x={-190} y={178} />
            <Window x={-262} y={262} /> <rect x={-182} y="282" width="42" height="78" fill="#5d3b2e" />
          </House>
        </g>
        <Tree x={2670} scale={0.95} />
      </g>
      <use href="#row" x="1540" />

      {/* Overhead wires, never quite straight */}
      <path d={`M-10 112Q40 190 336 96Q640 160 1000 90T1700 96T2500 90T3300 96T4200 90`} stroke="var(--metal)" strokeWidth="1.8" fill="none" opacity=".75" />

      <rect x={LEFT} y="348" width={WIDTH} height="12" fill="url(#kerb)" />

      {/* Streetlight */}
      <g className="art-lamp">
        <path className="art-cone" d="M346 100h50l70 260H262z" fill="url(#cone)" />
        <ellipse className="art-cone" cx="364" cy="360" rx="110" ry="9" fill="#ffe08a" />
        <path d="M330 360V128q0-36 36-38h16" stroke="var(--metal)" strokeWidth="8" fill="none" />
        <rect x="322" y="334" width="16" height="26" fill="var(--metal)" />
        <path d="M340 84h58q6 0 6 6v6h-64z" fill="var(--metal)" />
        <rect className="art-bulb" x="346" y="95" width="52" height="7" rx="3" fill="#fff2c4" />
      </g>

      {/* Garbage */}
      <g className="art-garbage">
        <g className="art-lid">
          <path d="M210 298h72l-4-9h-64z" fill="#1f5c3b" />
        </g>
        <path d="M212 298h68l-6 54h-56z" fill="#2c7a4e" />
        <path d="M226 304l3 42M246 304v42M266 304l-3 42" stroke="#1f5c3b" strokeWidth="4" />
        <circle cx="226" cy="354" r="6" fill="#1f292d" />
        <circle cx="266" cy="354" r="6" fill="#1f292d" />
        {BAGS.map((bag, i) => (
          <g key={bag.x} transform={`translate(${bag.x} ${bag.y})`}>
            <path className="art-bag" d={bag.d} fill={bag.fill} style={{ "--i": i, "--dx": `${232 - bag.x}px`, "--dy": `${292 - bag.y}px` }} />
          </g>
        ))}
        <g className="art-flies" fill="#1f292d">
          <circle cx="236" cy="262" r="1.8" />
          <circle cx="256" cy="254" r="1.8" />
          <circle cx="268" cy="268" r="1.8" />
        </g>
      </g>

      {/* Ground, cut open */}
      <rect x={LEFT} y="404" width={WIDTH} height="700" fill="var(--soil-1)" />
      <path d={`M${LEFT} 486q200-14 420 2t460-6 520 8 480-10 620 6 900-2 860 2V1104H${LEFT}z`} fill="var(--soil-2)" />
      <path d={`M${LEFT} 604q260-16 520 0t560-4 560 8 640-10 1120 4 860-2V1104H${LEFT}z`} fill="var(--soil-3)" />
      <rect x={LEFT} y="404" width={WIDTH} height="700" fill="url(#flecks)" />
      <rect x={LEFT} y="386" width={WIDTH} height="20" fill="url(#gravel)" />
      <rect x={LEFT} y="360" width={WIDTH} height="27" fill="var(--asphalt)" />
      <rect x={LEFT} y="360" width={WIDTH} height="3" fill="#fff" opacity=".16" />
      <path d="M905 406c-6 34-34 40-52 58M905 406c4 30 26 34 44 46M905 406v40" stroke="var(--trunk)" strokeWidth="6" fill="none" strokeLinecap="round" />

      {/* Pothole */}
      <g className="art-pothole">
        <path d="M738 359h104c-4 9-10 9-14 17-6 12-20 9-30 16-12 5-22-1-32-4-14-3-14-15-20-19-4-3-7-6-8-10z" fill="var(--soil-1)" />
        <path d="M738 359h104c-4 9-10 9-14 17-6 12-20 9-30 16-12 5-22-1-32-4-14-3-14-15-20-19-4-3-7-6-8-10z" fill="#000" opacity=".28" />
        <path d="M754 372h74c-4 12-18 11-28 17-12 5-20 0-30-3-10-2-12-9-16-14z" fill="var(--leak)" opacity=".8" />
        <path className="art-cracks" d="M730 358l-9 4M850 358l10 5M748 356l-4-5M836 356l5-6" stroke="var(--asphalt-edge)" strokeWidth="3" strokeLinecap="round" />
        <path className="art-patch" d="M734 358h112v5c-6 8-12 7-16 14-6 12-20 9-32 16-12 5-22-1-32-4-14-3-14-15-20-19-6-4-10-6-12-10z" fill="var(--asphalt-edge)" />
        <path className="art-patch-line" d="M734 360h112" stroke="var(--paint)" strokeWidth="4" />
      </g>
      <g transform="translate(618 288)">
        <g className="art-auto">
          <path d="M34 9h26q9 0 13 8l9 18H34z" fill="var(--window)" />
          <path d="M2 36V14Q2 2 16 2h46q12 0 18 11l12 23H82L72 18q-4-7-11-7H36v25z" fill="#f2b91d" />
          <path d="M2 34h90q12 2 13 13v13H2z" fill="#2c7a4e" />
          <path d="M2 34h90l5 4H2z" fill="#fff" opacity=".3" />
          <circle cx="50" cy="20" r="6" fill="#6e4936" />
          <path d="M41 35q0-9 9-9t9 9z" fill="#c8a165" />
          <circle cx="102" cy="48" r="3.5" fill="#fff2c4" />
          <g className="art-wheel" style={{ transformOrigin: "22px 61px" }}><circle cx="22" cy="61" r="11" fill="#1a2428" /><path d="M22 53v16M14 61h16" stroke="#9fb0ad" strokeWidth="2" /></g>
          <g className="art-wheel" style={{ transformOrigin: "88px 61px" }}><circle cx="88" cy="61" r="11" fill="#1a2428" /><path d="M88 53v16M80 61h16" stroke="#9fb0ad" strokeWidth="2" /></g>
        </g>
      </g>

      {/* Water main */}
      <g className="art-water">
        <ellipse className="art-stain" cx="480" cy="478" rx="96" ry="36" fill="#1c0e0a" />
        <path d="M66 441V360M84 441V360" stroke="var(--pipe)" strokeWidth="0" />
        <rect x="70" y="384" width="11" height="60" fill="url(#pipe)" />
        <rect x={LEFT} y="441" width={WIDTH} height="30" fill="url(#pipe)" />
        {[-640, -400, -160, 180, 330, 480, 700, 960, 1220, 1480, 1740, 2000].map((x) => (
          <rect key={x} x={x - 8} y="437" width="16" height="38" rx="2" fill="var(--pipe-light)" />
        ))}
        <path className="art-crack" d="M476 437l6 9-7 7 8 8-5 14" stroke="#0d2a36" strokeWidth="3.5" fill="none" strokeLinejoin="round" />
        <g className="art-drops" fill="var(--leak)">
          {DROPS.map((dx, i) => (
            <circle key={dx} cx="480" cy={i % 2 ? 474 : 440} r={i % 3 ? 4 : 5.5} style={{ "--dx": `${dx}px`, "--dy": i % 2 ? "30px" : "-26px", "--i": i }} />
          ))}
        </g>
        <g className="art-clamp">
          <rect x="462" y="433" width="36" height="46" rx="4" fill="#39515c" />
          <path d="M462 444h36M462 468h36" stroke="#8ea6b0" strokeWidth="3" />
          <circle cx="480" cy="437" r="3.5" fill="#dfe9ee" />
          <circle cx="480" cy="475" r="3.5" fill="#dfe9ee" />
        </g>
      </g>

      {/* Drain */}
      <g className="art-drain">
        <path d="M878 360h72v164h-72z" fill="var(--drain-wall)" />
        <path d="M888 360h52v164h-52z" fill="var(--drain-air)" />
        <rect x={LEFT} y="514" width={WIDTH} height="74" fill="var(--drain-wall)" />
        <rect x={LEFT} y="522" width={WIDTH} height="58" fill="var(--drain-air)" />
        <rect x="888" y="512" width="52" height="14" fill="var(--drain-air)" />
        <rect className="art-level" x={LEFT} y="527" width={900 - LEFT} height="53" fill="var(--drain-water)" />
        <rect x="896" y="564" width="3400" height="16" fill="var(--drain-water)" />
        <rect className="art-shaft-level" x="888" y="380" width="52" height="150" fill="var(--drain-water)" />
        <path className="art-flow" d={`M${LEFT - 80} 567${"q10-5 20 0t20 0".repeat(110)}`} stroke="#fff" strokeOpacity=".5" strokeWidth="2.5" fill="none" />
        <g className="art-block">
          <path d="M884 580v-44q10-12 24-8t20 14v38z" fill="#e8e4d6" />
          <path d="M890 580v-22l14-10 12 8v24z" fill="#3d79a8" />
          <path d="M908 528l14-4 8 12-10 10-14-6z" fill="#c9483a" />
          <path d="M912 580v-18h8v-6h6v6h6v18z" fill="#6bb08a" />
          <path d="M880 548l12-8 6 14-10 8z" fill="var(--paint)" />
        </g>
        <path className="art-overflow" d="M838 362q24-10 74-9t82 9z" fill="var(--drain-water)" />
        <g className="art-cover">
          <rect x="880" y="355" width="68" height="8" rx="2" fill="#7d8a8e" />
          <path d="M890 355v8M902 355v8M914 355v8M926 355v8M938 355v8" stroke="#4d5a5f" strokeWidth="2" />
        </g>
      </g>
    </svg>
  );
}

export default memo(StreetArt);
