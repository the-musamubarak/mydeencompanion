import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { AppIconProps } from '@/components/icons/AppIcons';
import type { ReactNode } from 'react';

interface KitRowProps {
  to: string;
  icon: React.ComponentType<AppIconProps>;
  title: string;
  hint?: ReactNode;
  /** Text at the far right, before the chevron (a count, say). */
  trailing?: ReactNode;
}

/** One row of a kit-style list: lavender icon square, title, a muted line under it, chevron. Rows sit
 *  flat inside a <KitList>, divided by hairlines, the way the kit lists surahs and collections. */
export function KitRow({ to, icon: Icon, title, hint, trailing }: KitRowProps) {
  return (
    <li>
      <Link to={to} className="flex items-center gap-3.5 rounded-xl py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[0.9rem] bg-lapis-soft text-lapis">
          <Icon className="h-[26px] w-[26px]" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[1rem] font-medium text-foreground">{title}</span>
          {hint && <span className="block truncate text-[0.82rem] text-muted-foreground">{hint}</span>}
        </span>
        {trailing && <span className="shrink-0 text-[0.82rem] font-medium tabular-nums text-muted-foreground">{trailing}</span>}
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </Link>
    </li>
  );
}

export function KitList({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <ul className="divide-y divide-border" aria-label={label}>
      {children}
    </ul>
  );
}
