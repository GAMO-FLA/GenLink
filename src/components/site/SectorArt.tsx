import type { ReactNode } from 'react';

/*
 * Sector illustrations for the hero collage: people at work in sectors that matter across Africa.
 * One art direction: flat shapes, no outlines, faceless figures, deep skin tones, the site's bright
 * collage palette. Fixed art colours (they do not follow the theme). Decorative only.
 * Each scene is drawn on a 200x200 canvas, anchored to the bottom of its tile and cropped to fit.
 */

const INK = '#131619';
const HAIR = '#1b1311';
const CREAM = '#fff3df';
const SKIN = { deep: '#5a3324', rich: '#7b4a33', warm: '#a46a44' } as const;

function Scene({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <svg
      className={wide ? 'absolute inset-0 size-full overflow-visible' : 'absolute inset-0 size-full'}
      viewBox={wide ? '0 0 400 200' : '0 0 200 200'}
      preserveAspectRatio={wide ? 'xMidYMax meet' : 'xMidYMax slice'}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** Head, neck and hair. `hair` picks the style; `cx`, `cy` place the head centre. */
function Head({
  cx,
  cy,
  skin,
  hair = 'short',
  wrap = '#6b4dff',
}: {
  cx: number;
  cy: number;
  skin: string;
  hair?: 'short' | 'afro' | 'wrap' | 'none';
  wrap?: string;
}) {
  return (
    <g>
      {hair === 'afro' && <circle cx={cx} cy={cy - 6} r="16.5" fill={HAIR} />}
      <rect x={cx - 4.5} y={cy + 6} width="9" height="12" rx="3" fill={skin} />
      <circle cx={cx} cy={cy} r="11.5" fill={skin} />
      {hair === 'short' && <path d={`M${cx - 12} ${cy - 1} Q${cx - 12} ${cy - 14} ${cx} ${cy - 14} Q${cx + 12} ${cy - 14} ${cx + 12} ${cy - 1} Q${cx + 4} ${cy - 8} ${cx - 12} ${cy - 1}Z`} fill={HAIR} />}
      {hair === 'afro' && <path d={`M${cx - 11.5} ${cy - 2} Q${cx} ${cy - 11} ${cx + 11.5} ${cy - 2} Q${cx + 11} ${cy - 13} ${cx} ${cy - 14} Q${cx - 11} ${cy - 13} ${cx - 11.5} ${cy - 2}Z`} fill={HAIR} />}
      {hair === 'wrap' && (
        <g>
          <path d={`M${cx - 12.5} ${cy + 1} Q${cx - 14} ${cy - 17} ${cx} ${cy - 17} Q${cx + 14} ${cy - 17} ${cx + 12.5} ${cy + 1} Q${cx} ${cy - 7} ${cx - 12.5} ${cy + 1}Z`} fill={wrap} />
          <ellipse cx={cx + 10} cy={cy - 17} rx="7.5" ry="5" transform={`rotate(-25 ${cx + 10} ${cy - 17})`} fill={wrap} />
          <path d={`M${cx - 11} ${cy - 5} Q${cx} ${cy - 13} ${cx + 11} ${cy - 5}`} stroke="#fff6b8" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

function Hand({ x, y, skin }: { x: number; y: number; skin: string }) {
  return <circle cx={x} cy={y} r="4.6" fill={skin} />;
}

function Sleeve({ from, to, color, w = 10 }: { from: [number, number]; to: [number, number]; color: string; w?: number }) {
  return <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />;
}

function Shoes({ x, y, gap = 12 }: { x: number; y: number; gap?: number }) {
  return (
    <g fill={HAIR}>
      <ellipse cx={x - gap / 2} cy={y} rx="8" ry="3.6" />
      <ellipse cx={x + gap / 2} cy={y} rx="8" ry="3.6" />
    </g>
  );
}

/** A farmer hoeing a field of young crops under a low sun. */
export function FarmingScene() {
  const skin = SKIN.rich;
  return (
    <Scene>
      <circle cx="156" cy="48" r="34" fill="#fff6b8" opacity=".3" />
      <circle cx="156" cy="48" r="18" fill="#fff6b8" />
      <path d="M0 126 Q44 100 96 122 T200 108 V200 H0Z" fill="#8fdc7c" />
      <path d="M0 146 Q62 122 124 142 T200 132 V200 H0Z" fill="#3cb872" />
      <path d="M0 160 H200 V200 H0Z" fill="#168a57" />
      <g stroke="#0f6e45" strokeWidth="2.2" strokeLinecap="round">
        <path d="M0 172 H200" />
        <path d="M0 184 H200" />
        <path d="M0 196 H200" />
      </g>
      <g fill="#7be08f">
        {[12, 40, 68, 150, 178].flatMap((x, i) =>
          [166, 178, 190].map((y) => (
            <path key={`${x}-${y}`} d={`M${x + (i % 2) * 5} ${y} q-5 -7 0 -13 q5 6 0 13z`} />
          )),
        )}
      </g>
      {/* Farmer */}
      <rect x="86" y="128" width="12" height="46" rx="5" fill="#2b2a63" />
      <rect x="102" y="128" width="12" height="46" rx="5" fill="#2b2a63" />
      <Shoes x={100} y={176} />
      <rect x="82" y="88" width="36" height="48" rx="15" fill="#ffc93c" />
      <rect x="82" y="124" width="36" height="6" fill="#5a3fe0" opacity=".9" />
      <Head cx={100} cy={72} skin={skin} hair="none" />
      <ellipse cx="100" cy="66" rx="25" ry="5.5" fill="#f3d38a" />
      <path d="M86 66 Q86 47 100 47 Q114 47 114 66Z" fill="#f3d38a" />
      <rect x="86" y="60" width="28" height="4.5" fill="#5a3fe0" />
      {/* Hoe, held with both hands */}
      <line x1="136" y1="82" x2="121" y2="178" stroke="#8a5a2b" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M112 172 L136 167 L139 176 L114 181Z" fill="#aab3bd" />
      <Sleeve from={[116, 98]} to={[130, 112]} color="#ffc93c" w={9} />
      <Hand x={131} y={113} skin={skin} />
      <Sleeve from={[86, 100]} to={[124, 134]} color="#e9a923" w={9} />
      <Hand x={125} y={135} skin={skin} />
    </Scene>
  );
}

/** A student in a hoodie and headphones at a laptop, seen across a desk. Centred on x=100. */
function StudentAtLaptop() {
  const skin = SKIN.deep;
  return (
    <g>
      <rect x="74" y="98" width="52" height="60" rx="22" fill="#6b4dff" />
      <path d="M90 100 Q100 112 110 100" stroke="#5a3fe0" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Head cx={100} cy={78} skin={skin} hair="afro" />
      <path d="M86 76 Q100 54 114 76" stroke="#ffd23f" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <rect x="82" y="73" width="6" height="11" rx="3" fill="#ffd23f" />
      <rect x="112" y="73" width="6" height="11" rx="3" fill="#ffd23f" />
      <Sleeve from={[82, 118]} to={[90, 146]} color="#5a3fe0" w={12} />
      <Sleeve from={[118, 118]} to={[110, 146]} color="#5a3fe0" w={12} />
      <rect x="66" y="112" width="68" height="40" rx="5" fill="#cfd4dc" />
      <circle cx="100" cy="132" r="5.5" fill="#fff" opacity=".85" />
      <rect x="60" y="149" width="80" height="5" rx="2.5" fill="#aab1bb" />
    </g>
  );
}

/** A student at a laptop with a lamp, books and a graduation cap. */
export function EducationScene() {
  const skin = SKIN.deep;
  return (
    <Scene>
      <rect x="124" y="30" width="56" height="64" rx="9" fill="#fff" opacity=".28" />
      <path d="M152 30 V94 M124 62 H180" stroke="#fff" strokeWidth="2.5" opacity=".35" />
      {/* Floating graduation cap */}
      <g transform="rotate(-12 50 52)">
        <path d="M30 52 L50 42 L70 52 L50 62Z" fill={INK} />
        <path d="M40 57 V68 Q50 74 60 68 V57 L50 62Z" fill="#2b2a63" />
        <path d="M68 53 V68" stroke="#ffd23f" strokeWidth="2" />
        <circle cx="68" cy="70" r="2.6" fill="#ffd23f" />
      </g>
      {/* Desk */}
      <rect x="12" y="150" width="176" height="11" rx="5.5" fill={CREAM} />
      <rect x="30" y="161" width="140" height="4" fill="#000" opacity=".1" />
      <rect x="30" y="161" width="6" height="39" fill="#e9d6b6" />
      <rect x="164" y="161" width="6" height="39" fill="#e9d6b6" />
      <StudentAtLaptop />
      {/* Books */}
      <g transform="translate(-16 0)">
      <rect x="142" y="142" width="36" height="8" rx="2" fill="#19b37a" />
      <rect x="146" y="134" width="30" height="8" rx="2" fill="#2f7bff" />
      <rect x="144" y="126" width="32" height="8" rx="2" fill="#ffd23f" />
      </g>
      {/* Lamp */}
      <g transform="translate(12 0)">
      <rect x="24" y="146" width="18" height="4" rx="2" fill={INK} />
      <path d="M33 146 L40 120 L58 110" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M52 105 L70 112 L62 125Z" fill="#ffd23f" />
      </g>
    </Scene>
  );
}

/** A community health worker beside a village clinic. */
export function HealthScene() {
  const skin = SKIN.warm;
  return (
    <Scene>
      <circle cx="112" cy="98" r="62" fill="#fff" opacity=".14" />
      {/* Clinic */}
      <rect x="10" y="90" width="72" height="8" rx="4" fill="#0f8f8f" />
      <rect x="14" y="98" width="64" height="80" rx="3" fill="#fff" opacity=".92" />
      <rect x="35" y="140" width="22" height="38" rx="11" fill="#19b3b3" />
      <circle cx="46" cy="116" r="12" fill="#2f7bff" />
      <rect x="44" y="108" width="4" height="16" fill="#fff" />
      <rect x="38" y="114" width="16" height="4" fill="#fff" />
      <path d="M0 178 H200 V200 H0Z" fill="#0a6f7a" opacity=".55" />
      {/* Health worker */}
      <rect x="124" y="136" width="10" height="42" rx="4" fill="#2b2a63" />
      <rect x="137" y="136" width="10" height="42" rx="4" fill="#2b2a63" />
      <Shoes x={135.5} y={180} gap={13} />
      <rect x="112" y="90" width="46" height="54" rx="15" fill="#fff" />
      <path d="M127 92 L135 108 L143 92Z" fill="#19b3b3" />
      <line x1="135" y1="108" x2="135" y2="144" stroke="#d3d9e0" strokeWidth="2" />
      <path d="M126 98 Q126 120 135 120 Q144 120 144 98" stroke={INK} strokeWidth="2" fill="none" />
      <circle cx="135" cy="121" r="3" fill={INK} />
      <Head cx={135} cy={72} skin={skin} hair="short" />
      <Sleeve from={[158, 100]} to={[162, 126]} color="#fff" w={11} />
      <Hand x={162} y={130} skin={skin} />
      <Sleeve from={[116, 100]} to={[108, 122]} color="#eef1f5" w={11} />
      {/* Clipboard */}
      <rect x="94" y="112" width="24" height="32" rx="3" fill="#6aa0ff" />
      <rect x="97" y="117" width="18" height="24" rx="1.5" fill="#fff" />
      <g stroke="#b7bfc9" strokeWidth="2" strokeLinecap="round">
        <path d="M100 124 H112" />
        <path d="M100 130 H112" />
        <path d="M100 136 H108" />
      </g>
      <Hand x={107} y={124} skin={skin} />
    </Scene>
  );
}

/** A technician installing a solar panel. */
export function EnergyScene() {
  const skin = SKIN.deep;
  return (
    <Scene>
      <circle cx="48" cy="48" r="30" fill="#fff6b8" opacity=".28" />
      <circle cx="48" cy="48" r="17" fill="#fff6b8" />
      <g stroke="#fff6b8" strokeWidth="3.2" strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return <line key={i} x1={48 + Math.cos(a) * 24} y1={48 + Math.sin(a) * 24} x2={48 + Math.cos(a) * 32} y2={48 + Math.sin(a) * 32} />;
        })}
      </g>
      <path d="M0 174 H200 V200 H0Z" fill="#1d3fa8" opacity=".5" />
      {/* Solar panel */}
      <g transform="translate(-14 0)">
      <rect x="152" y="136" width="6" height="40" fill="#3b4252" />
      <path d="M118 96 L186 84 L196 132 L128 144Z" fill="#1d3fa8" />
      <g stroke="#6aa0ff" strokeWidth="1.6">
        <path d="M135 93 L150.5 141 M152 90 L162 138 M169 87 L173.5 135" />
        <path d="M121.3 112 L189.3 100 M124.7 128 L192.7 116" />
      </g>
      <path d="M118 96 L186 84 L188 94 L120 106Z" fill="#fff" opacity=".2" />
      </g>
      {/* Technician */}
      <rect x="75" y="134" width="11" height="42" rx="4" fill="#3b4252" />
      <rect x="89" y="134" width="11" height="42" rx="4" fill="#3b4252" />
      <Shoes x={87.5} y={178} gap={14} />
      <rect x="66" y="88" width="38" height="52" rx="13" fill="#ffd23f" />
      <rect x="66" y="110" width="38" height="5" fill="#fff" />
      <rect x="66" y="124" width="38" height="5" fill="#fff" />
      <Head cx={85} cy={70} skin={skin} hair="none" />
      <path d="M71 68 Q71 49 85 49 Q99 49 99 68Z" fill="#fff" />
      <rect x="67" y="64" width="37" height="5.5" rx="2.7" fill="#fff" />
      <rect x="83" y="47" width="4" height="18" rx="2" fill="#d3d9e0" />
      <Sleeve from={[101, 98]} to={[116, 88]} color="#ffd23f" w={9} />
      <Hand x={119} y={86} skin={skin} />
      <Sleeve from={[69, 100]} to={[74, 124]} color="#e6b800" w={9} />
      <rect x="64" y="114" width="22" height="15" rx="2.5" fill={INK} />
      <rect x="66.5" y="116.5" width="17" height="10" rx="1.5" fill="#19e0c7" />
      <Hand x={76} y={127} skin={skin} />
    </Scene>
  );
}

/** A trader paying by mobile money at her market stall. */
export function MobileMoneyScene() {
  const skin = SKIN.rich;
  return (
    <Scene>
      {/* Stall awning */}
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} fill={i % 2 === 0 ? '#2f7bff' : CREAM}>
          <rect x={i * 20} y="0" width="20" height="38" />
          <circle cx={i * 20 + 10} cy="38" r="10" />
        </g>
      ))}
      {/* Coins */}
      <g fill="#ffd23f" stroke="#f0b400" strokeWidth="2">
        <circle cx="38" cy="96" r="12" />
        <circle cx="166" cy="124" r="8" />
        <circle cx="176" cy="84" r="6" />
      </g>
      <circle cx="38" cy="96" r="6.5" fill="none" stroke="#f0b400" strokeWidth="2" />
      <path d="M0 180 H200 V200 H0Z" fill="#5b3f9b" opacity=".45" />
      {/* Trader */}
      <rect x="86" y="178" width="8" height="14" rx="3" fill={skin} />
      <rect x="102" y="178" width="8" height="14" rx="3" fill={skin} />
      <Shoes x={98} y={194} gap={16} />
      <path d="M80 104 H116 L124 180 H72Z" fill="#19b37a" />
      <g fill="#ffd23f" opacity=".85">
        {[
          [84, 128],
          [98, 140],
          [110, 124],
          [90, 158],
          [108, 160],
          [100, 118],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" />
        ))}
      </g>
      <rect x="80" y="92" width="36" height="34" rx="14" fill="#19b37a" />
      <Head cx={98} cy={76} skin={skin} hair="wrap" wrap="#6b4dff" />
      <Sleeve from={[82, 104]} to={[84, 134]} color="#14a06b" w={9} />
      <Hand x={85} y={138} skin={skin} />
      <Sleeve from={[114, 104]} to={[128, 94]} color="#19b37a" w={9} />
      {/* Phone */}
      <rect x="130" y="64" width="26" height="42" rx="5.5" fill={INK} />
      <rect x="133" y="68" width="20" height="34" rx="3" fill="#fff" />
      <circle cx="143" cy="82" r="7.5" fill="#19b37a" />
      <path d="M139.5 82 l2.8 3 l5-6" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="137" y="93" width="12" height="2.8" rx="1.4" fill="#d3d9e0" />
      <Hand x={130} y={96} skin={skin} />
    </Scene>
  );
}

/** A woman filling a jerrycan at a village water point. */
export function WaterScene() {
  const skin = SKIN.deep;
  return (
    <Scene>
      <g fill="#fff" opacity=".6">
        <ellipse cx="42" cy="44" rx="20" ry="9" />
        <ellipse cx="58" cy="38" rx="14" ry="9" />
        <ellipse cx="160" cy="62" rx="16" ry="7" />
      </g>
      <path d="M0 178 H200 V200 H0Z" fill="#5b3f9b" opacity=".5" />
      <ellipse cx="116" cy="178" rx="20" ry="3.5" fill="#7fd6ff" />
      {/* Standpipe */}
      <rect x="140" y="170" width="38" height="8" rx="3" fill="#cfd6df" />
      <rect x="146" y="84" width="9" height="90" rx="3" fill="#5b6b82" />
      <rect x="116" y="82" width="38" height="9" rx="4.5" fill="#5b6b82" />
      <rect x="112" y="82" width="9" height="16" rx="2.5" fill="#46556b" />
      <rect x="150" y="72" width="16" height="5.5" rx="2.7" fill="#2f7bff" />
      <rect x="114.5" y="98" width="4" height="46" rx="2" fill="#7fd6ff" />
      <path d="M130 118 q-3.5 6 0 9 q3.5 -3 0 -9z M170 100 q-3 5 0 8 q3 -3 0 -8z" fill="#7fd6ff" />
      {/* Jerrycan */}
      <rect x="102" y="144" width="28" height="34" rx="5" fill="#ffd23f" />
      <rect x="106" y="138" width="11" height="9" rx="3" fill="none" stroke="#f0b400" strokeWidth="3" />
      <rect x="119" y="139" width="7" height="7" rx="2" fill="#f0b400" />
      <rect x="107" y="158" width="18" height="4" rx="2" fill="#f0b400" opacity=".7" />
      {/* Woman */}
      <rect x="52" y="168" width="7" height="22" rx="3" fill={skin} />
      <rect x="64" y="168" width="7" height="22" rx="3" fill={skin} />
      <Shoes x={61.5} y={192} gap={13} />
      <path d="M47 100 H77 L84 172 H40Z" fill="#6b4dff" />
      <g fill="#fff6b8" opacity=".85">
        {[
          [52, 122],
          [66, 134],
          [58, 152],
          [72, 118],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.6" />
        ))}
      </g>
      <rect x="48" y="90" width="28" height="30" rx="12" fill="#6b4dff" />
      <Head cx={62} cy={74} skin={skin} hair="wrap" wrap="#ffd23f" />
      <Sleeve from={[73, 102]} to={[97, 130]} color="#5a3fe0" w={9} />
      <Hand x={100} y={133} skin={skin} />
      <Sleeve from={[51, 102]} to={[47, 132]} color="#5a3fe0" w={9} />
      <Hand x={46} y={136} skin={skin} />
    </Scene>
  );
}

/** A courier on a motorbike carrying a parcel through the city. */
export function LogisticsScene() {
  const skin = SKIN.rich;
  return (
    <Scene>
      {/* Skyline */}
      <g fill="#fff" opacity=".3">
        <rect x="8" y="104" width="28" height="72" rx="3" />
        <rect x="40" y="128" width="20" height="48" rx="3" />
        <rect x="142" y="98" width="30" height="78" rx="3" />
        <rect x="174" y="124" width="22" height="52" rx="3" />
      </g>
      <g fill="#fff" opacity=".5">
        {[
          [14, 114],
          [24, 114],
          [14, 130],
          [24, 130],
          [148, 108],
          [160, 108],
          [148, 124],
          [160, 124],
          [148, 140],
          [160, 140],
        ].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="6" height="7" rx="1.5" />
        ))}
      </g>
      <path d="M0 176 H200 V200 H0Z" fill="#3b2f6b" opacity=".55" />
      <path d="M0 188 H200" stroke="#fff" strokeWidth="2.5" strokeDasharray="14 12" opacity=".6" />
      {/* Parcel on the rack */}
      <rect x="40" y="134" width="46" height="6" rx="3" fill={INK} />
      <rect x="44" y="98" width="40" height="38" rx="4" fill="#ffc93c" />
      <rect x="62" y="98" width="4" height="38" fill="#6b4dff" />
      <rect x="48" y="108" width="12" height="3" rx="1.5" fill="#6b4dff" opacity=".8" />
      {/* Bike */}
      <path d="M76 154 L92 124 H116 Q125 124 129 133 L138 152Z" fill="#6b4dff" />
      <rect x="84" y="116" width="36" height="9" rx="4.5" fill={INK} />
      <path d="M127 134 L120 104" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M127 134 L141 160" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M113 104 H128" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="134" cy="140" r="4" fill="#fff6b8" />
      {[
        [72, 160],
        [142, 160],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="17" fill={INK} />
          <circle cx={x} cy={y} r="8.5" fill="#cfd4dc" />
          <circle cx={x} cy={y} r="3" fill={INK} />
        </g>
      ))}
      {/* Rider */}
      <path d="M100 118 L124 130 L122 154" stroke="#2b2a63" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <ellipse cx="124" cy="156" rx="8" ry="3.6" fill={HAIR} />
      <path d="M100 116 L104 90" stroke="#2f7bff" strokeWidth="22" strokeLinecap="round" />
      <path d="M106 94 L122 104" stroke="#2468e0" strokeWidth="9" strokeLinecap="round" />
      <Hand x={124} y={105} skin={skin} />
      <rect x="102" y="76" width="9" height="12" rx="3" fill={skin} />
      <circle cx="108" cy="72" r="11.5" fill={skin} />
      <path d="M95 72 Q95 55 109 55 Q123 55 123 69 L97 75Z" fill="#ffd23f" />
      <path d="M113 63 Q121 63 123 69" stroke="#fff6b8" strokeWidth="3" fill="none" strokeLinecap="round" />
    </Scene>
  );
}

const SANS = 'ui-sans-serif, system-ui, sans-serif';

/** Participants: a builder at a laptop, a shareable project page and prize coins on the desk. */
export function BuilderScene() {
  return (
    <Scene wide>
      {/* Shareable project page */}
      <g transform="rotate(4 288 68)">
        <rect x="236" y="26" width="104" height="80" rx="9" fill="#fff" />
        <g fill="#d3d9e0">
          <circle cx="248" cy="38" r="2.6" />
          <circle cx="257" cy="38" r="2.6" />
          <circle cx="266" cy="38" r="2.6" />
        </g>
        <rect x="246" y="48" width="84" height="32" rx="5" fill="#6aa0ff" />
        <path d="M246 80 L270 60 L286 72 L300 62 L330 80Z" fill="#2f7bff" />
        <circle cx="314" cy="58" r="5" fill="#fff6b8" />
        <rect x="246" y="88" width="52" height="5" rx="2.5" fill="#d3d9e0" />
        <circle cx="320" cy="92" r="7" fill="#19b37a" />
        <path d="M316.500 92 L319 94.500 L324 89.500" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* Desk */}
      <rect x="30" y="150" width="340" height="11" rx="5.5" fill={CREAM} />
      <rect x="50" y="161" width="300" height="4" fill="#000" opacity=".1" />
      <rect x="60" y="161" width="6" height="39" fill="#e9d6b6" />
      <rect x="334" y="161" width="6" height="39" fill="#e9d6b6" />
      <rect x="0" y="198" width="400" height="2" fill="none" />
      {/* Mug */}
      <rect x="62" y="132" width="15" height="18" rx="3" fill="#2f7bff" />
      <path d="M77 137 Q85 138 83 145 Q81 148 77 147" stroke="#2f7bff" strokeWidth="3" fill="none" />
      {/* Prize coins */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="306" y={144 - i * 6} width="30" height="6.500" rx="3.250" fill={i % 2 === 0 ? '#ffd23f' : '#e6b800'} />
      ))}
      <g transform="translate(40 0)">
        <StudentAtLaptop />
      </g>
    </Scene>
  );
}

/** Organizers: a host beside the challenge brief, and the winners' podium with a trophy. */
export function PodiumScene() {
  const skin = SKIN.warm;
  return (
    <Scene wide>
      {/* Challenge brief board */}
      <rect x="40" y="22" width="120" height="90" rx="9" fill="#fff" opacity=".88" />
      <rect x="54" y="36" width="62" height="8" rx="4" fill={INK} opacity=".8" />
      <rect x="54" y="54" width="90" height="4.500" rx="2.250" fill="#aab1bb" />
      <rect x="54" y="64" width="74" height="4.500" rx="2.250" fill="#aab1bb" />
      <rect x="54" y="82" width="46" height="15" rx="7.500" fill="#19b37a" />
      <circle cx="132" cy="92" r="9" fill="#ffd23f" />
      {/* Ground */}
      <rect x="-300" y="176" width="1000" height="40" fill="#1d3fa8" opacity=".35" />
      {/* Podium */}
      <rect x="214" y="132" width="48" height="44" rx="4" fill="#fff" opacity=".92" />
      <rect x="262" y="112" width="48" height="64" rx="4" fill="#6b4dff" />
      <rect x="310" y="146" width="48" height="30" rx="4" fill="#19b37a" />
      <g fontFamily={SANS} fontWeight="700" fontSize="22" textAnchor="middle">
        <text x="238" y="162" fill={INK}>2</text>
        <text x="286" y="146" fill="#fff">1</text>
        <text x="334" y="168" fill="#fff">3</text>
      </g>
      {/* Trophy */}
      <path d="M272 76 H300 V88 Q300 100 286 102 Q272 100 272 88Z" fill="#ffd23f" />
      <path d="M272 80 Q261 80 263 90 Q265 96 273 95" stroke="#ffd23f" strokeWidth="3.500" fill="none" strokeLinecap="round" />
      <path d="M300 80 Q311 80 309 90 Q307 96 299 95" stroke="#ffd23f" strokeWidth="3.500" fill="none" strokeLinecap="round" />
      <rect x="283" y="101" width="6" height="7" fill="#e6b800" />
      <rect x="276" y="107" width="20" height="5" rx="2" fill="#e6b800" />
      {/* Host, beside the podium */}
      <g transform="translate(70 0)">
      <rect x="107" y="128" width="12" height="48" rx="5" fill="#2b2a63" />
      <rect x="123" y="128" width="12" height="48" rx="5" fill="#2b2a63" />
      <Shoes x={121} y={177} />
      <rect x="103" y="88" width="36" height="50" rx="14" fill="#ffd23f" />
      <path d="M113 90 L121 106 L129 90Z" fill="#fff" />
      <Head cx={121} cy={72} skin={skin} hair="wrap" wrap="#19b37a" />
      <Sleeve from={[139, 100]} to={[156, 86]} color="#ffd23f" w={9} />
      <Hand x={158} y={84} skin={skin} />
      <rect x="86" y="112" width="24" height="30" rx="3" fill="#6aa0ff" />
      <rect x="90" y="116" width="16" height="22" rx="1.500" fill="#fff" />
      <Sleeve from={[104, 100]} to={[100, 126]} color="#e6b800" w={9} />
      <Hand x={99} y={128} skin={skin} />
      </g>
    </Scene>
  );
}

/** Teams: three people around a table with a laptop, talking in a team chat. */
export function TeamScene() {
  return (
    <Scene wide>
      {/* Chat bubbles */}
      <rect x="74" y="22" width="86" height="36" rx="14" fill="#fff" />
      <path d="M98 58 L92 72 L112 58Z" fill="#fff" />
      <rect x="88" y="33" width="50" height="4.500" rx="2.250" fill="#aab1bb" />
      <rect x="88" y="43" width="34" height="4.500" rx="2.250" fill="#aab1bb" />
      <rect x="244" y="38" width="86" height="36" rx="14" fill="#6b4dff" />
      <path d="M306 74 L314 88 L292 74Z" fill="#6b4dff" />
      <rect x="258" y="49" width="48" height="4.500" rx="2.250" fill="#fff" />
      <rect x="258" y="59" width="30" height="4.500" rx="2.250" fill="#fff" opacity=".7" />
      {/* Left teammate */}
      <rect x="108" y="102" width="44" height="58" rx="20" fill="#6b4dff" />
      <Head cx={130} cy={82} skin={SKIN.deep} hair="wrap" wrap="#ffd23f" />
      {/* Centre teammate */}
      <rect x="178" y="94" width="44" height="66" rx="20" fill="#2f7bff" />
      <Head cx={200} cy={74} skin={SKIN.rich} hair="afro" />
      {/* Right teammate */}
      <rect x="248" y="102" width="44" height="58" rx="20" fill="#2b2a63" />
      <Head cx={270} cy={82} skin={SKIN.warm} hair="short" />
      {/* Table and laptop */}
      <rect x="70" y="150" width="260" height="11" rx="5.500" fill={CREAM} />
      <rect x="86" y="161" width="228" height="4" fill="#000" opacity=".1" />
      <rect x="96" y="161" width="6" height="39" fill="#e9d6b6" />
      <rect x="298" y="161" width="6" height="39" fill="#e9d6b6" />
      <Hand x={126} y={150} skin={SKIN.deep} />
      <Hand x={274} y={150} skin={SKIN.warm} />
      <rect x="172" y="118" width="56" height="34" rx="5" fill="#cfd4dc" />
      <circle cx="200" cy="135" r="5" fill="#fff" opacity=".85" />
      <rect x="166" y="149" width="68" height="4.500" rx="2.250" fill="#aab1bb" />
    </Scene>
  );
}
