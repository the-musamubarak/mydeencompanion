import { parseTajweed } from '@/services/tajweedService';

/** Map the API's rule names onto a handful of readable colour groups (see index.css `.tj-*`). */
function ruleClass(rule?: string): string | undefined {
  if (!rule) return undefined;
  if (rule.startsWith('madda')) return 'tj-madd';
  if (rule === 'ghunnah' || rule.startsWith('ikhfa')) return 'tj-ghunnah';
  if (rule.startsWith('idgham')) return 'tj-idgham';
  if (rule === 'iqlab') return 'tj-iqlab';
  if (rule === 'qalqalah') return 'tj-qalqalah';
  return 'tj-silent'; // ham_wasl, laam_shamsiyah, slnt
}

export function TajweedText({ markup }: { markup: string }) {
  return (
    <>
      {parseTajweed(markup).map((s, i) =>
        s.rule ? (
          <span key={i} className={ruleClass(s.rule)}>
            {s.text}
          </span>
        ) : (
          <span key={i}>{s.text}</span>
        )
      )}
    </>
  );
}
