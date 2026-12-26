import { useNavigate } from 'react-router-dom';

/** Surah | Juz switch shared by both Quran list pages. */
export function QuranTabs({ active }: { active: 'surah' | 'juz' }) {
  const navigate = useNavigate();
  const tabs = [
    { id: 'surah', label: 'Surah', to: '/quran' },
    { id: 'juz', label: 'Juz', to: '/juz' },
  ] as const;
  return (
    // The kit's underline tabs
    <div className="grid grid-cols-2 border-b border-border" role="tablist" aria-label="Browse the Quran by">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          type="button"
          aria-selected={active === t.id}
          onClick={() => active !== t.id && navigate(t.to, { replace: true })}
          className={
            'relative h-12 text-[0.95rem] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ' +
            (active === t.id
              ? 'text-violet-deep after:absolute after:inset-x-3 after:bottom-[-1px] after:h-[3px] after:rounded-t-full after:bg-primary'
              : 'text-muted-foreground')
          }
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
