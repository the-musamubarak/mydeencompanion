import { NavLink, useLocation } from 'react-router-dom';
import { DuasIcon, HadithNavIcon, HomeIcon, YouIcon, type AppIconProps } from '@/components/icons/AppIcons';
import { QuranIcon } from '@/components/icons/IslamicIcons';
import { cn } from '@/lib/utils';

interface BottomNavProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

type NavIcon = React.ComponentType<AppIconProps>;

const navItems: { to: string; icon: NavIcon; label: string; also?: string[] }[] = [
  { to: '/', icon: HomeIcon, label: 'Home', also: ['/prayer-times', '/qibla', '/calendar', '/explore'] },
  { to: '/quran', icon: QuranIcon, label: 'Quran', also: ['/juz'] },
  { to: '/hadith', icon: HadithNavIcon, label: 'Hadith' },
  { to: '/duas', icon: DuasIcon, label: 'Duas', also: ['/azkar', '/tasbeeh'] },
  { to: '/my-deen', icon: YouIcon, label: 'You', also: ['/favorites', '/bookmarks', '/wraps', '/settings', '/about'] },
];

/** True inside a surah: the reader gets the whole screen and its own player. */
const isReaderPath = (pathname: string) => /^\/quran\/\d+/.test(pathname) || pathname.startsWith("/wrap/");

export function BottomNav(_: BottomNavProps) {
  const { pathname } = useLocation();
  if (isReaderPath(pathname)) return null;
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-lg safe-area-pb"
      aria-label="Primary navigation"
    >
      <div className="mx-auto grid h-[4.25rem] max-w-lg grid-cols-5 px-1">
        {navItems.map(({ to, icon: Icon, label, also }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className="flex flex-col items-center justify-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {({ isActive: routeActive }) => {
              const isActive = routeActive || !!also?.some((p) => pathname.startsWith(p));
              return (
                <span className={cn('flex flex-col items-center gap-1', isActive ? 'text-lapis' : 'text-muted-foreground')}>
                  <span className={cn('grid h-[1.875rem] w-14 place-items-center rounded-full', isActive && 'bg-lapis-soft')}>
                    <Icon className="h-[24px] w-[24px]" strokeWidth={isActive ? 2 : 1.6} weight={isActive ? 'fill' : 'regular'} aria-hidden="true" />
                  </span>
                  <span className={cn('text-[0.75rem] leading-none', isActive ? 'font-semibold' : 'font-medium')}>{label}</span>
                </span>
              );
            }}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
