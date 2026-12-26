import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { WrapIcon as Sparkles } from '@/components/icons/AppIcons';
import type { UserSettings } from '@/hooks/useLocalStorage';
import { periodId, periodShort, wrapsDue } from '@/services/wrap';

/** On Today: "Your November wrap is ready" for the first week of a month, and the year's wrap from 1 December. */
export function WrapInvite({ settings }: { settings: UserSettings }) {
  const due = useMemo(() => wrapsDue(settings, new Date()), [settings]);
  const p = due[0];
  if (!p) return null;
  const year = p.kind === 'year';
  return (
    <Link
      to={`/wrap/${periodId(p)}`}
      className="wrap-bg-night relative flex items-center gap-4 overflow-hidden rounded-[1.25rem] p-4 text-white shadow-[0_14px_28px_-16px_rgba(36,15,79,.8)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#F9B091] text-[#240F4F]">
        <Sparkles className="h-6 w-6" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[0.8rem] text-white/80">{settings.name ? `${settings.name}, your` : 'Your'} {year ? 'year in review' : 'monthly wrap'} is ready</span>
        <span className="block truncate text-[1.1rem] font-semibold">{year ? `${p.year} with the Quran` : `Your ${periodShort(p)} wrap`}</span>
      </span>
      <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
    </Link>
  );
}
