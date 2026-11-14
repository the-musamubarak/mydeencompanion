import { NavLink } from 'react-router-dom';
import { Book, Moon, Sun, Settings, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BottomNavProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/quran', icon: Book, label: 'Quran' },
  { to: '/azkar', icon: Sun, label: 'Azkar' },
  { to: '/tasbeeh', icon: Moon, label: 'Tasbeeh' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export function BottomNav({ darkMode, onToggleDarkMode }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 glass-nav border-t border-border/60 safe-area-pb z-50">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center w-16 h-14 rounded-xl transition-all duration-200',
                isActive
                  ? 'gradient-primary text-primary-foreground shadow-md scale-105'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              )
            }
          >
            <Icon className="w-5 h-5 mb-1" />
            <span className="text-xs font-medium">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
