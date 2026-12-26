import type { SkyArcModel } from './sky';

const W = 354;
const X0 = 22;
const X1 = 332;
const BASE = 122;
const H = 100;

const point = (f: number): [number, number] => [X0 + (X1 - X0) * f, BASE - H * Math.sin(Math.PI * f)];
const path = (to: number) => {
  let d = '';
  for (let i = 0; i <= 60; i++) {
    const [x, y] = point((to * i) / 60);
    d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
};

/** Compact clock for the arc labels: "4:08" (the period is obvious from the sky). */
const shortClock = (d: Date) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, '');

/** The sun's (or by night the moon's) path across the hero, drawn to the real prayer times. */
export function SkyArc({ model, className }: { model: SkyArcModel; className?: string }) {
  const [sx, sy] = point(model.now);
  const label = (name: string, t: Date) => `${name} ${shortClock(t)}`;
  const summary = `${model.night ? 'Night' : 'Day'} from ${label(model.start.label, model.start.time)} to ${label(model.end.label, model.end.time)}, ${Math.round(model.now * 100)}% through`;

  return (
    <svg viewBox={`0 0 ${W} 150`} className={className} role="img" aria-label={summary} style={{ overflow: 'visible' }}>
      <path d={path(1)} stroke="rgba(255,255,255,.4)" strokeWidth={2} strokeDasharray="2 6" fill="none" strokeLinecap="round" />
      {model.now > 0 && <path d={path(model.now)} stroke="#fff" strokeWidth={2.5} fill="none" strokeLinecap="round" />}
      <line x1={0} x2={W} y1={BASE} y2={BASE} stroke="rgba(255,255,255,.35)" />
      <g fontSize={11.5} fill="#fff" fontFamily="'Poppins', system-ui, sans-serif" stroke="rgba(36,15,79,.45)" strokeWidth={3} strokeLinejoin="round" paintOrder="stroke">
        <text x={X0} y={BASE + 20} textAnchor="start">{label(model.start.label, model.start.time)}</text>
        <text x={X1} y={BASE + 20} textAnchor="end">{label(model.end.label, model.end.time)}</text>
        {model.marks.map((m) => {
          const [x, y] = point(m.at);
          const right = m.at > 0.6;
          const left = m.at < 0.3;
          return (
            <g key={m.label}>
              <circle cx={x} cy={y} r={4.5} fill={m.at <= model.now ? '#fff' : 'rgba(255,255,255,.6)'} />
              {/* When the sun or moon sits on a mark, its label moves under the arc so the two don't collide */}
              <text
                x={right ? x + 10 : left ? x - 10 : x}
                y={Math.abs(m.at - model.now) < 0.08 ? y + 30 : left || right ? y - 10 : y - 14}
                textAnchor={right ? 'start' : left ? 'end' : 'middle'}
              >
                {label(m.label, m.time)}
              </text>
            </g>
          );
        })}
      </g>
      {[X0, X1].map((x) => (
        <circle key={x} cx={x} cy={BASE} r={4} fill="#fff" />
      ))}
      {model.night ? (
        <g>
          <circle cx={sx} cy={sy} r={20} fill="rgba(244,227,168,.18)" />
          <circle cx={sx} cy={sy} r={11} fill="#F4E3A8" />
          <circle cx={sx + 5} cy={sy - 4} r={9.5} fill="#101a4c" />
        </g>
      ) : (
        <g>
          <circle cx={sx} cy={sy} r={22} fill="rgba(255,236,170,.35)" />
          <circle cx={sx} cy={sy} r={11} fill="#FFE7A0" />
        </g>
      )}
    </svg>
  );
}
