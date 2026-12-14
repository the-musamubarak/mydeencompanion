import { NavLink } from 'react-router-dom';
import { Settings, Home } from 'lucide-react';
import { QuranIcon, SunriseIcon, TasbeehIcon } from '@/components/icons/IslamicIcons';
import { cn } from '@/lib/utils';

interface BottomNavProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/quran', icon: QuranIcon, label: 'Quran' },
  { to: '/azkar', icon: SunriseIcon, label: 'Azkar' },
  { to: '/tasbeeh', icon: TasbeehIcon, label: 'Tasbeeh' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export function BottomNav({ darkMode, onToggleDarkMode }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 px-3 safe-area-pb" aria-label="Primary navigation">
      <div className="glass-nav flex h-[68px] max-w-lg mx-auto items-center justify-around rounded-[22px] border border-border/75 px-1.5 mb-2 shadow-elevated">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'relative flex h-[58px] min-w-14 flex-col items-center justify-center px-2 rounded-2xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute top-1 h-1 w-5 rounded-full gradient-primary" aria-hidden="true" />
                )}
                <Icon className="mb-0.5 h-[22px] w-[22px]" strokeWidth={isActive ? 2.2 : 1.7} aria-hidden="true" />
                <span className="text-[11px] font-semibold">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
