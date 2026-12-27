import { memo } from 'react';

const CX = 170;
const CY = 226;
const R = 132; // the ring the Kaaba travels on
const at = (deg: number, r: number): [number, number] => [CX + r * Math.sin((deg * Math.PI) / 180), CY - r * Math.cos((deg * Math.PI) / 180)];

/** Degree marks and compass points, drawn once and turned as a whole. */
const Card = memo(function Card() {
  return (
    <g>
      {Array.from({ length: 72 }, (_, i) => {
        const major = i % 6 === 0;
        const [x1, y1] = at(i * 5, R - 14);
        const [x2, y2] = at(i * 5, R - (major ? 26 : 20));
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeOpacity={major ? 0.75 : 0.32} strokeWidth={major ? 2 : 1.3} strokeLinecap="round" />;
      })}
    </g>
  );
});

/** From the top of the ring round to the Kaaba: how far there is to turn, and which way. */
function TurnArc({ turn }: { turn: number }) {
  const gap = 15; // stops at the edge of the Kaaba
  const size = Math.abs(turn);
  if (size < gap + 16) return null;
  const sign = Math.sign(turn);
  const [x1, y1] = at(sign * 16, R);
  const [x2, y2] = at(sign * (size - gap), R);
  return (
    <path
      d={`M${x1} ${y1}A${R} ${R} 0 ${size - gap - 16 > 180 ? 1 : 0} ${sign > 0 ? 1 : 0} ${x2} ${y2}`}
      stroke="#F9B091" strokeWidth={5} strokeLinecap="round" fill="none"
    />
  );
}

function Kaaba() {
  return (
    <g>
      <path d="M-19-13 0-20 19-13V14L0 21-19 14Z" fill="#0E0720" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.2} strokeLinejoin="round" />
      <path d="M-19-13 0-6 19-13 0-20Z" fill="#2A1B4D" />
      <path d="M-19-6.500 0 .5 19-6.500V-1L0 6-19-1Z" fill="#E9BE62" />
      <path d="M6 18.700V9.200l6-2.200v9.500Z" fill="#E9BE62" />
      <path d="M0-6V21" stroke="#fff" strokeOpacity={0.18} />
    </g>
  );
}

const NICHE = 'M136 128V72C136 50 156 44 170 22 184 44 204 50 204 72V128Z';
const NICHE_INNER = 'M142 128V74C142 56 159 50 170 33 181 50 198 56 198 74V128';

interface QiblaDialProps {
  heading: number;
  /** Degrees clockwise from north to the Kaaba. */
  bearing: number;
  /** Degrees left to turn, clockwise; null while there is no compass (the dial then rests with north at the top). */
  turn: number | null;
  facing: boolean;
}

/**
 * The niche at the top is a mihrab, the arch that marks the Qibla in a mosque. It stays still, straight ahead of the
 * phone; turning brings the Kaaba round the ring, and it lights up when the Kaaba stands inside.
 */
export function QiblaDial({ heading, bearing, turn, facing }: QiblaDialProps) {
  const kaaba = turn ?? bearing;
  const [kx, ky] = at(kaaba, R);
  return (
    <svg viewBox="0 0 340 372" className="qibla-dial" aria-hidden="true">
      <defs>
        <linearGradient id="qb-niche" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF1DC" />
          <stop offset="1" stopColor="#F9B091" />
        </linearGradient>
        <linearGradient id="qb-beam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FFD9BF" stopOpacity="0" />
          <stop offset="1" stopColor="#FFD9BF" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id="qb-glow">
          <stop offset="0" stopColor="#FFCDAE" stopOpacity="0.75" />
          <stop offset="1" stopColor="#F9B091" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx={CX} cy={CY} r={R} fill="#fff" fillOpacity={0.05} stroke="#fff" strokeOpacity={0.28} strokeWidth={1.5} />
      <g className="qibla-light">
        <circle cx={CX} cy={86} r={120} fill="url(#qb-glow)" />
        <path d={`M${CX} ${CY}L136 128H204Z`} fill="url(#qb-beam)" />
      </g>

      <g transform={`rotate(${-heading} ${CX} ${CY})`}>
        <Card />
      </g>
      {(['N', 'E', 'S', 'W'] as const).map((point, i) => {
        const [x, y] = at(i * 90 - heading, R - 41);
        return (
          <text key={point} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={i ? 15 : 19} fontWeight={i ? 500 : 700} fill={i ? '#fff' : '#F9B091'} fillOpacity={i ? 0.75 : 1}>
            {point}
          </text>
        );
      })}

      {turn !== null && (
        <>
          <path d={NICHE} fill="#1D0C48" stroke="#fff" strokeOpacity={0.85} strokeWidth={2} strokeLinejoin="round" />
          <path d={NICHE} className="qibla-light" fill="url(#qb-niche)" />
          <path d={NICHE_INNER} fill="none" stroke={facing ? '#C9704A' : '#F9B091'} strokeOpacity={0.6} strokeWidth={1.2} strokeLinejoin="round" />
          {!facing && <TurnArc turn={turn} />}
        </>
      )}

      {/* The Kaaba stays upright while it travels round the ring */}
      <g transform={`translate(${kx} ${ky})`}>
        <Kaaba />
      </g>

      {turn !== null && (
        <text x={CX} y={CY + 2} textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize={52} fontWeight={600} letterSpacing={-1.5} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {Math.round(Math.abs(turn))}°
        </text>
      )}
    </svg>
  );
}
