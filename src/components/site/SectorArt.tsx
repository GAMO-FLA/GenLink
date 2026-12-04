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
          <path d={`M${cx - 11} ${cy - 5} Q${cx} ${cy - 13} ${cx + 11} ${cy - 5}`} stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" />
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
      <circle cx="156" cy="48" r="34" fill="#ffffff" opacity=".3" />
      <circle cx="156" cy="48" r="18" fill="#ffffff" />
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
      <rect x="82" y="88" width="36" height="48" rx="15" fill="#6aa0ff" />
      <rect x="82" y="124" width="36" height="6" fill="#5a3fe0" opacity=".9" />
      <Head cx={100} cy={72} skin={skin} hair="none" />
      <ellipse cx="100" cy="66" rx="25" ry="5.5" fill="#e8dcc8" />
      <path d="M86 66 Q86 47 100 47 Q114 47 114 66Z" fill="#e8dcc8" />
      <rect x="86" y="60" width="28" height="4.5" fill="#5a3fe0" />
      {/* Hoe, held with both hands */}
      <line x1="136" y1="82" x2="121" y2="178" stroke="#8a5a2b" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M112 172 L136 167 L139 176 L114 181Z" fill="#aab3bd" />
      <Sleeve from={[116, 98]} to={[130, 112]} color="#6aa0ff" w={9} />
      <Hand x={131} y={113} skin={skin} />
      <Sleeve from={[86, 100]} to={[124, 134]} color="#2f7bff" w={9} />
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
      <path d="M86 76 Q100 54 114 76" stroke="#19e0c7" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <rect x="82" y="73" width="6" height="11" rx="3" fill="#19e0c7" />
      <rect x="112" y="73" width="6" height="11" rx="3" fill="#19e0c7" />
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
        <path d="M68 53 V68" stroke="#19e0c7" strokeWidth="2" />
        <circle cx="68" cy="70" r="2.6" fill="#19e0c7" />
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
      <rect x="144" y="126" width="32" height="8" rx="2" fill="#19e0c7" />
      </g>
      {/* Lamp */}
      <g transform="translate(12 0)">
      <rect x="24" y="146" width="18" height="4" rx="2" fill={INK} />
      <path d="M33 146 L40 120 L58 110" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M52 105 L70 112 L62 125Z" fill="#19e0c7" />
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
      <circle cx="48" cy="48" r="30" fill="#ffffff" opacity=".28" />
      <circle cx="48" cy="48" r="17" fill="#ffffff" />
      <g stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round">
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
      <rect x="66" y="88" width="38" height="52" rx="13" fill="#19e0c7" />
      <rect x="66" y="110" width="38" height="5" fill="#fff" />
      <rect x="66" y="124" width="38" height="5" fill="#fff" />
      <Head cx={85} cy={70} skin={skin} hair="none" />
      <path d="M71 68 Q71 49 85 49 Q99 49 99 68Z" fill="#fff" />
      <rect x="67" y="64" width="37" height="5.5" rx="2.7" fill="#fff" />
      <rect x="83" y="47" width="4" height="18" rx="2" fill="#d3d9e0" />
      <Sleeve from={[101, 98]} to={[116, 88]} color="#19e0c7" w={9} />
      <Hand x={119} y={86} skin={skin} />
      <Sleeve from={[69, 100]} to={[74, 124]} color="#10b5a1" w={9} />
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
      <g fill="#19e0c7" stroke="#10b5a1" strokeWidth="2">
        <circle cx="38" cy="96" r="12" />
        <circle cx="166" cy="124" r="8" />
        <circle cx="176" cy="84" r="6" />
      </g>
      <circle cx="38" cy="96" r="6.5" fill="none" stroke="#10b5a1" strokeWidth="2" />
      <path d="M0 180 H200 V200 H0Z" fill="#5b3f9b" opacity=".45" />
      {/* Trader */}
      <rect x="86" y="178" width="8" height="14" rx="3" fill={skin} />
      <rect x="102" y="178" width="8" height="14" rx="3" fill={skin} />
      <Shoes x={98} y={194} gap={16} />
      <path d="M80 104 H116 L124 180 H72Z" fill="#19b37a" />
      <g fill="#19e0c7" opacity=".85">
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
      <rect x="102" y="144" width="28" height="34" rx="5" fill="#19e0c7" />
      <rect x="106" y="138" width="11" height="9" rx="3" fill="none" stroke="#10b5a1" strokeWidth="3" />
      <rect x="119" y="139" width="7" height="7" rx="2" fill="#10b5a1" />
      <rect x="107" y="158" width="18" height="4" rx="2" fill="#10b5a1" opacity=".7" />
      {/* Woman */}
      <rect x="52" y="168" width="7" height="22" rx="3" fill={skin} />
      <rect x="64" y="168" width="7" height="22" rx="3" fill={skin} />
      <Shoes x={61.5} y={192} gap={13} />
      <path d="M47 100 H77 L84 172 H40Z" fill="#6b4dff" />
      <g fill="#ffffff" opacity=".85">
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
      <Head cx={62} cy={74} skin={skin} hair="wrap" wrap="#19e0c7" />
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
      <rect x="44" y="98" width="40" height="38" rx="4" fill="#d9c29c" />
      <rect x="62" y="98" width="4" height="38" fill="#6b4dff" />
      <rect x="48" y="108" width="12" height="3" rx="1.5" fill="#6b4dff" opacity=".8" />
      {/* Bike */}
      <path d="M76 154 L92 124 H116 Q125 124 129 133 L138 152Z" fill="#6b4dff" />
      <rect x="84" y="116" width="36" height="9" rx="4.5" fill={INK} />
      <path d="M127 134 L120 104" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M127 134 L141 160" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M113 104 H128" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="134" cy="140" r="4" fill="#ffffff" />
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
      <path d="M95 72 Q95 55 109 55 Q123 55 123 69 L97 75Z" fill="#19e0c7" />
      <path d="M113 63 Q121 63 123 69" stroke="#ffffff" strokeWidth="3" fill="none" strokeLinecap="round" />
    </Scene>
  );
}

const SANS = 'ui-sans-serif, system-ui, sans-serif';

/* ---------- Wide scenes (400x200): the audience panel. Same art direction, more setting and detail. ---------- */

/** A torso with rounded shoulders, flat at the bottom (tables cover it), and a soft shade down one side. */
function Torso({ x, y, w, h, color, shadeLeft = false }: { x: number; y: number; w: number; h: number; color: string; shadeLeft?: boolean }) {
  const r = Math.min(18, w / 2.4);
  const s = shadeLeft ? x + w * 0.3 : x + w * 0.7;
  return (
    <g>
      <path d={`M${x} ${y + h} V${y + r} Q${x} ${y} ${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h}Z`} fill={color} />
      {shadeLeft ? (
        <path d={`M${x} ${y + h} V${y + r} Q${x} ${y} ${x + r} ${y} H${s} V${y + h}Z`} fill="#000" opacity=".12" />
      ) : (
        <path d={`M${s} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h} H${s}Z`} fill="#000" opacity=".12" />
      )}
    </g>
  );
}

/** A laptop facing the viewer, with a little product UI on its screen. `x`, `y`: top-left of the lid. */
function LaptopFront({ x, y, w = 64, accent = '#6b4dff' }: { x: number; y: number; w?: number; accent?: string }) {
  const h = w * 0.64;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="4" fill="#2a2f38" />
      <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx="2" fill="#f5f7fb" />
      <rect x={x + 3} y={y + 3} width={w - 6} height={h * 0.2} rx="2" fill={accent} />
      <circle cx={x + 8} cy={y + 3 + h * 0.1} r="1.6" fill="#fff" opacity=".8" />
      <rect x={x + 7} y={y + h * 0.34} width={w * 0.38} height="3" rx="1.5" fill="#2a2f38" opacity=".75" />
      <rect x={x + 7} y={y + h * 0.48} width={w * 0.52} height="2.4" rx="1.2" fill="#aab1bb" />
      <rect x={x + 7} y={y + h * 0.6} width={w * 0.3} height="2.4" rx="1.2" fill="#aab1bb" />
      <rect x={x + w * 0.62} y={y + h * 0.34} width={w * 0.28} height={h * 0.42} rx="2" fill="#19e0c7" />
      <rect x={x + 7} y={y + h * 0.74} width={w * 0.22} height="5" rx="2.5" fill="#19b37a" />
      <path d={`M${x - 6} ${y + h} H${x + w + 6} L${x + w + 2} ${y + h + 5} H${x - 2}Z`} fill="#c3c9d2" />
      <rect x={x + w / 2 - 7} y={y + h} width="14" height="2" rx="1" fill="#aab1bb" />
    </g>
  );
}

/** A potted plant. `x`: pot centre, `y`: floor line. */
function Plant({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-2 -26 Q-22 -46 -18 -70 Q-4 -54 -2 -26Z" fill="#19b37a" />
      <path d="M2 -26 Q20 -50 14 -78 Q-2 -58 2 -26Z" fill="#2fc98f" />
      <path d="M0 -24 Q-30 -30 -34 -50 Q-12 -46 0 -24Z" fill="#0f8f5f" />
      <path d="M0 -24 Q28 -28 32 -48 Q10 -46 0 -24Z" fill="#19b37a" />
      <path d="M-14 -26 H14 L10 0 H-10Z" fill="#f4f1ea" />
      <path d="M2 -26 H14 L10 0 H2Z" fill="#000" opacity=".1" />
      <rect x="-16" y="-29" width="32" height="5" rx="2.5" fill="#fff" />
    </g>
  );
}

/** A mug, with a curl of steam. `x`, `y`: bottom-left on the table. */
function Mug({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <path d={`M${x + 4} ${y - 22} Q${x} ${y - 28} ${x + 4} ${y - 33} M${x + 10} ${y - 22} Q${x + 6} ${y - 29} ${x + 10} ${y - 35}`} stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity=".75" />
      <rect x={x} y={y - 18} width="15" height="18" rx="3" fill={color} />
      <rect x={x + 9} y={y - 18} width="6" height="18" rx="2" fill="#000" opacity=".12" />
      <path d={`M${x + 15} ${y - 13} Q${x + 22} ${y - 12} ${x + 20} ${y - 6} Q${x + 18} ${y - 3} ${x + 15} ${y - 4}`} stroke={color} strokeWidth="2.8" fill="none" />
    </g>
  );
}

/** A table top with a front edge, a soft shadow and two legs. */
function Table({ x, w, y = 150 }: { x: number; w: number; y?: number }) {
  return (
    <g>
      <ellipse cx={x + w / 2} cy="192" rx={w / 2 + 10} ry="6" fill="#000" opacity=".1" />
      <rect x={x + 14} y={y + 10} width="6" height={190 - y - 10} fill="#d9c29c" />
      <rect x={x + w - 20} y={y + 10} width="6" height={190 - y - 10} fill="#d9c29c" />
      <rect x={x} y={y} width={w} height="7" rx="3.5" fill={CREAM} />
      <rect x={x + 2} y={y + 6} width={w - 4} height="5" rx="2" fill="#e6dccb" />
    </g>
  );
}

/** Participants: a builder at a laptop by a window, a shareable project page and prize coins on the desk. */
export function BuilderScene() {
  const skin = SKIN.deep;
  return (
    <Scene wide>
      <circle cx="205" cy="98" r="96" fill="#fff" opacity=".16" />
      {/* Floor */}
      <rect x="-400" y="188" width="1200" height="12" fill="#3b2bd6" opacity=".16" />
      {/* Window with a view of the hills at sunrise */}
      <g>
        <rect x="36" y="12" width="104" height="112" rx="8" fill="#fff" />
        <rect x="43" y="19" width="90" height="98" rx="4" fill="#c9e6f6" />
        <circle cx="104" cy="58" r="13" fill="#ffffff" />
        <path d="M43 92 Q68 70 92 86 Q112 74 133 88 V117 H43Z" fill="#9be36a" />
        <path d="M43 104 Q80 90 133 102 V117 H43Z" fill="#2fc98f" />
        <rect x="86" y="19" width="4" height="98" fill="#fff" />
        <rect x="43" y="66" width="90" height="4" fill="#fff" />
        <rect x="30" y="120" width="116" height="7" rx="3.5" fill="#fff" />
      </g>
      {/* Wall shelf with books */}
      <rect x="292" y="14" width="80" height="5" rx="2.5" fill="#fff" opacity=".9" />
      <rect x="298" y="-6" width="8" height="20" rx="1.5" fill="#6b4dff" />
      <rect x="308" y="-2" width="7" height="16" rx="1.5" fill="#19e0c7" />
      <rect x="317" y="-8" width="9" height="22" rx="1.5" fill="#2f7bff" />
      <rect x="330" y="0" width="16" height="14" rx="7" fill="#19b37a" />
      {/* Chair back */}
      <rect x="176" y="86" width="58" height="80" rx="16" fill="#2b2a63" />
      {/* Builder */}
      <Torso x={180} y={96} w={50} h={60} color="#6b4dff" />
      <path d="M195 98 Q205 110 215 98" stroke="#4b33d6" strokeWidth="3" fill="none" strokeLinecap="round" />
      <line x1="199" y1="104" x2="198" y2="116" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="211" y1="104" x2="212" y2="116" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
      <Head cx={205} cy={76} skin={skin} hair="afro" />
      <path d="M190 74 Q205 52 220 74" stroke="#19e0c7" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <rect x="186" y="71" width="7" height="12" rx="3.5" fill="#19e0c7" />
      <rect x="217" y="71" width="7" height="12" rx="3.5" fill="#19e0c7" />
      <Sleeve from={[186, 114]} to={[180, 144]} color="#5a3fe0" w={11} />
      <Sleeve from={[224, 114]} to={[232, 144]} color="#5a3fe0" w={11} />
      {/* Desk */}
      <Table x={80} w={250} />
      <LaptopFront x={172} y={108} w={66} />
      <Mug x={110} y={150} color="#2f7bff" />
      {/* Desk lamp */}
      <path d="M150 150 L142 118 L160 100" stroke="#2a2f38" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M152 92 L172 104 L162 112Z" fill="#19e0c7" />
      <ellipse cx="145" cy="150" rx="9" ry="2.5" fill="#2a2f38" />
      {/* Prize coins and a medal */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="262" y={142 - i * 6} width="28" height="6.5" rx="3.25" fill="#10b5a1" />
          <rect x="262" y={142 - i * 6} width="28" height="4.5" rx="2.25" fill="#19e0c7" />
        </g>
      ))}
      <path d="M300 112 L306 126 L312 112Z" fill="#6b4dff" />
      <path d="M308 112 L312 126 L318 112Z" fill="#2f7bff" />
      <circle cx="309" cy="134" r="10" fill="#19e0c7" />
      <circle cx="309" cy="134" r="6.5" fill="#10b5a1" />
      <path d="M309 129.5 L310.6 132.8 L314 133.2 L311.4 135.4 L312.1 138.8 L309 137 L305.9 138.8 L306.6 135.4 L304 133.2 L307.4 132.8Z" fill="#ffffff" />
      {/* Shareable project page, floating */}
      <g transform="rotate(5 336 70)">
        <rect x="286" y="34" width="104" height="78" rx="9" fill="#000" opacity=".1" transform="translate(3 5)" />
        <rect x="286" y="34" width="104" height="78" rx="9" fill="#fff" />
        <g fill="#d3d9e0">
          <circle cx="297" cy="44" r="2.4" />
          <circle cx="305" cy="44" r="2.4" />
          <circle cx="313" cy="44" r="2.4" />
        </g>
        <rect x="294" y="52" width="88" height="30" rx="5" fill="#8fd3ff" />
        <path d="M294 82 L316 64 L330 74 L344 62 L382 82Z" fill="#2f7bff" />
        <circle cx="366" cy="61" r="5" fill="#ffffff" />
        <rect x="294" y="89" width="50" height="5" rx="2.5" fill="#2a2f38" opacity=".75" />
        <rect x="294" y="99" width="34" height="4" rx="2" fill="#d3d9e0" />
        <rect x="350" y="94" width="32" height="11" rx="5.5" fill="#19b37a" />
        <path d="M356 99.5 L359 102 L364 97" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Plant x={56} y={188} s={0.75} />
    </Scene>
  );
}

/** Organizers: a host presenting the challenge brief on a stage, and the winners' podium with a trophy. */
export function PodiumScene() {
  const skin = SKIN.warm;
  return (
    <Scene wide>
      {/* Spotlights */}
      <path d="M262 -10 L224 128 H352 L300 -10Z" fill="#fff" opacity=".14" />
      <path d="M100 -10 L58 150 H170 L124 -10Z" fill="#fff" opacity=".1" />
      {/* Confetti */}
      <g>
        {[
          [214, 30, '#19e0c7', 20], [236, 14, '#6b4dff', -30], [330, 22, '#fff', 40], [352, 46, '#19e0c7', -10],
          [196, 58, '#19e0c7', 35], [370, 76, '#6b4dff', 15], [312, 6, '#19e0c7', -45], [250, 48, '#fff', 10],
        ].map(([x, y, c, r], i) => (
          <rect key={i} x={x as number} y={y as number} width="7" height="3.6" rx="1.4" fill={c as string} transform={`rotate(${r} ${x} ${y})`} />
        ))}
      </g>
      {/* Stage */}
      <rect x="-400" y="176" width="1200" height="24" fill="#1d3fa8" opacity=".38" />
      <rect x="-400" y="176" width="1200" height="3" fill="#fff" opacity=".35" />
      {/* Brief on a screen stand */}
      <rect x="92" y="112" width="4" height="66" fill="#2a2f38" />
      <path d="M80 178 L94 168 L108 178" stroke="#2a2f38" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="30" y="16" width="130" height="98" rx="9" fill="#000" opacity=".12" transform="translate(3 5)" />
      <rect x="30" y="16" width="130" height="98" rx="9" fill="#fff" />
      <rect x="30" y="16" width="130" height="20" rx="9" fill="#2f7bff" />
      <rect x="30" y="28" width="130" height="8" fill="#2f7bff" />
      <rect x="40" y="23" width="40" height="5" rx="2.5" fill="#fff" />
      <rect x="40" y="44" width="72" height="7" rx="3.5" fill={INK} opacity=".8" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle cx="45" cy={62 + i * 11} r="3.6" fill="#19b37a" />
          <path d={`M43.3 ${62 + i * 11} L44.6 ${63.3 + i * 11} L47 ${60.8 + i * 11}`} stroke="#fff" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          <rect x="53" y={60 + i * 11} width={[64, 52, 58][i]} height="4" rx="2" fill="#aab1bb" />
        </g>
      ))}
      <rect x="40" y="98" width="110" height="5" rx="2.5" fill="#e4e8ee" />
      <rect x="40" y="98" width="66" height="5" rx="2.5" fill="#6b4dff" />
      <circle cx="106" cy="100.5" r="4" fill="#6b4dff" />
      {/* Host, pointing at the brief */}
      <rect x="166" y="130" width="11" height="46" rx="5" fill="#2b2a63" />
      <rect x="180" y="130" width="11" height="46" rx="5" fill="#2b2a63" />
      <Shoes x={178.5} y={178} gap={14} />
      <Torso x={160} y={88} w={38} h={50} color="#19e0c7" shadeLeft />
      <path d="M170 90 L179 106 L188 90Z" fill="#fff" />
      <rect x="160" y="128" width="38" height="5" fill="#10b5a1" />
      <Head cx={179} cy={70} skin={skin} hair="wrap" wrap="#19b37a" />
      <Sleeve from={[164, 98]} to={[146, 84]} color="#10b5a1" w={9} />
      <Hand x={143} y={82} skin={skin} />
      <Sleeve from={[195, 100]} to={[200, 124]} color="#19e0c7" w={9} />
      <rect x="194" y="112" width="20" height="26" rx="3" fill="#6aa0ff" />
      <rect x="197" y="116" width="14" height="19" rx="1.5" fill="#fff" />
      <Hand x={201} y={126} skin={skin} />
      {/* Podium: front faces with lit tops */}
      <rect x="236" y="134" width="46" height="42" fill="#e9ecf3" />
      <rect x="236" y="130" width="46" height="6" rx="2" fill="#fff" />
      <rect x="282" y="112" width="48" height="64" fill="#5a3fe0" />
      <rect x="282" y="108" width="48" height="6" rx="2" fill="#8b6bff" />
      <rect x="330" y="148" width="46" height="28" fill="#139e6c" />
      <rect x="330" y="144" width="46" height="6" rx="2" fill="#2fc98f" />
      <rect x="306" y="112" width="24" height="64" fill="#000" opacity=".1" />
      <g fontFamily={SANS} fontWeight="700" fontSize="20" textAnchor="middle">
        <text x="259" y="163" fill={INK} opacity=".7">2</text>
        <text x="306" y="148" fill="#fff">1</text>
        <text x="353" y="169" fill="#fff">3</text>
      </g>
      {/* Trophy, with a glint */}
      <ellipse cx="306" cy="108" rx="14" ry="2.5" fill="#000" opacity=".12" />
      <rect x="296" y="100" width="20" height="7" rx="2" fill="#8a93a0" />
      <rect x="303" y="92" width="6" height="9" fill="#b7bfca" />
      <path d="M292 62 H320 V74 Q320 90 306 92 Q292 90 292 74Z" fill="#f2f4f8" />
      <path d="M306 62 H320 V74 Q320 90 306 92Z" fill="#cfd5de" />
      <path d="M292 66 Q281 66 283 76 Q285 82 293 81" stroke="#f2f4f8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M320 66 Q331 66 329 76 Q327 82 319 81" stroke="#cfd5de" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M297 67 Q297 80 302 86" stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M330 50 L332 56 L338 58 L332 60 L330 66 L328 60 L322 58 L328 56Z" fill="#fff" />
      {/* Medals on the lower steps */}
      <circle cx="259" cy="122" r="6" fill="#d3d9e0" />
      <circle cx="259" cy="122" r="3.5" fill="#fff" />
      <circle cx="353" cy="136" r="6" fill="#10b5a1" />
      <circle cx="353" cy="136" r="3.5" fill="#19e0c7" />
    </Scene>
  );
}

/** Teams: three teammates around a table, one at the laptop, one pointing, one in the team chat on a phone. */
export function TeamScene() {
  return (
    <Scene wide>
      <circle cx="204" cy="100" r="98" fill="#fff" opacity=".16" />
      {/* Floor */}
      <rect x="-400" y="188" width="1200" height="12" fill="#0f6b4a" opacity=".18" />
      {/* Pendant lamp */}
      <line x1="214" y1="-80" x2="214" y2="8" stroke="#2a2f38" strokeWidth="1.6" />
      <path d="M200 20 Q200 8 214 8 Q228 8 228 20Z" fill="#2a2f38" />
      <ellipse cx="214" cy="21" rx="6" ry="2.4" fill="#ffffff" />
      {/* Sticky-note board on the wall */}
      <rect x="248" y="8" width="78" height="52" rx="6" fill="#fff" opacity=".75" />
      <rect x="256" y="15" width="18" height="18" rx="2" fill="#19e0c7" transform="rotate(-4 265 24)" />
      <rect x="278" y="14" width="18" height="18" rx="2" fill="#c4b5ff" transform="rotate(3 287 23)" />
      <rect x="300" y="16" width="18" height="18" rx="2" fill="#8fd3ff" />
      <rect x="262" y="37" width="18" height="17" rx="2" fill="#9be36a" transform="rotate(2 271 45)" />
      <rect x="286" y="37" width="18" height="17" rx="2" fill="#19e0c7" transform="rotate(-3 295 45)" />
      {/* Chat: a message, a reply, and someone typing */}
      <g>
        <rect x="40" y="10" width="92" height="38" rx="14" fill="#fff" />
        <path d="M66 48 L60 62 L80 48Z" fill="#fff" />
        <circle cx="56" cy="29" r="7" fill="#19e0c7" />
        <rect x="68" y="22" width="52" height="4.5" rx="2.25" fill={INK} opacity=".55" />
        <rect x="68" y="32" width="36" height="4.5" rx="2.25" fill="#aab1bb" />
      </g>
      <g>
        <rect x="334" y="34" width="62" height="30" rx="12" fill="#6b4dff" />
        <path d="M346 64 L340 76 L358 64Z" fill="#6b4dff" />
        <rect x="344" y="44" width="40" height="4" rx="2" fill="#fff" />
        <rect x="344" y="53" width="26" height="4" rx="2" fill="#fff" opacity=".7" />
      </g>
      <g>
        <rect x="140" y="30" width="34" height="18" rx="9" fill="#fff" opacity=".9" />
        <circle cx="149" cy="39" r="2.4" fill="#aab1bb" />
        <circle cx="157" cy="39" r="2.4" fill="#aab1bb" />
        <circle cx="165" cy="39" r="2.4" fill="#aab1bb" />
      </g>
      {/* Left teammate, standing and pointing at the screen */}
      <rect x="94" y="138" width="11" height="48" rx="5" fill="#2b2a63" />
      <rect x="108" y="138" width="11" height="48" rx="5" fill="#2b2a63" />
      <Shoes x={106.5} y={188} gap={14} />
      <Torso x={86} y={92} w={42} h={52} color="#6b4dff" shadeLeft />
      <path d="M86 132 H128 L132 150 H82Z" fill="#4b33d6" />
      <Head cx={107} cy={72} skin={SKIN.deep} hair="wrap" wrap="#19e0c7" />
      <Sleeve from={[90, 104]} to={[88, 130]} color="#5a3fe0" w={10} />
      <Hand x={88} y={133} skin={SKIN.deep} />
      <Sleeve from={[124, 102]} to={[160, 114]} color="#6b4dff" w={10} />
      <Hand x={164} y={115} skin={SKIN.deep} />
      {/* Centre teammate, behind the laptop */}
      <rect x="186" y="84" width="56" height="82" rx="16" fill="#2b2a63" />
      <Torso x={190} y={96} w={48} h={56} color="#2f7bff" />
      <path d="M204 98 Q214 108 224 98" stroke="#1f5fd6" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Head cx={214} cy={76} skin={SKIN.rich} hair="afro" />
      <Sleeve from={[195, 114]} to={[188, 144]} color="#1f6bff" w={11} />
      <Sleeve from={[233, 114]} to={[240, 144]} color="#1f6bff" w={11} />
      {/* Right teammate, seated with the team chat open on a phone */}
      <rect x="286" y="90" width="54" height="76" rx="16" fill="#e9d6b6" />
      <Torso x={290} y={100} w={46} h={52} color="#19b37a" />
      <path d="M304 102 L313 112 L322 102" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Head cx={313} cy={80} skin={SKIN.warm} hair="short" />
      <Sleeve from={[296, 116]} to={[304, 132]} color="#139e6c" w={10} />
      <rect x="300" y="116" width="15" height="24" rx="3" fill={INK} />
      <rect x="302" y="119" width="11" height="17" rx="1.5" fill="#c4b5ff" />
      <rect x="304" y="122" width="7" height="3" rx="1.5" fill="#fff" />
      <rect x="304" y="128" width="5" height="3" rx="1.5" fill="#6b4dff" />
      <Hand x={307} y={136} skin={SKIN.warm} />
      <Sleeve from={[332, 116]} to={[342, 144]} color="#139e6c" w={10} />
      {/* Table */}
      <Table x={140} w={230} />
      <LaptopFront x={182} y={108} w={64} accent="#2f7bff" />
      <Hand x={343} y={147} skin={SKIN.warm} />
      <Mug x={346} y={150} color="#19e0c7" />
      <rect x="152" y="144" width="22" height="6" rx="1.5" fill="#fff" transform="rotate(-6 163 147)" />
      <rect x="258" y="145" width="20" height="5" rx="1.5" fill="#19e0c7" transform="rotate(5 268 147)" />
      <Plant x={30} y={188} s={0.8} />
    </Scene>
  );
}
