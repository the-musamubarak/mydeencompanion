import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Settings } from 'lucide-react';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  /** Show a back arrow (for pages that are not a tab). */
  back?: boolean;
  /** Extra actions placed before the settings gear. */
  actions?: ReactNode;
  showSettings?: boolean;
}

/** Cream header used across the app: optional back arrow, centred teal title, settings gear. */
export function PageHeader({ title, back, actions, showSettings = true }: PageHeaderProps) {
  const navigate = useNavigate();
  return (
    <header className="grid grid-cols-[3rem_1fr_auto] items-center gap-1 px-3 pb-2 pt-[max(0.9rem,env(safe-area-inset-top))]">
      {back ? (
        <button type="button" onClick={() => navigate(-1)} aria-label="Back" className="flex h-11 w-11 items-center justify-center rounded-full text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ArrowLeft className="h-6 w-6" />
        </button>
      ) : <span />}
      <h1 className="truncate text-center font-sans text-[1.35rem] font-semibold text-violet-deep">{title}</h1>
      <div className="flex min-w-[3rem] items-center justify-end gap-1">
        {actions}
        {showSettings && (
          <Link to="/settings" aria-label="Settings" className="flex h-11 w-11 items-center justify-center rounded-full text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Settings className="h-6 w-6" />
          </Link>
        )}
      </div>
    </header>
  );
}
