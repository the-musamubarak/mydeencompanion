import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { UserSettings } from '@/hooks/useLocalStorage';
import { HIJRI_MONTHS, daysInHijriMonth, hijriToGregorian, toHijri } from '@/lib/hijri';

interface IslamicCalendarPageProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

// Important Islamic dates (month, day, name, description)
const ISLAMIC_EVENTS = [
  { month: 1, day: 1, name: 'Islamic New Year', arabic: 'رأس السنة الهجرية', type: 'holiday' },
  { month: 1, day: 10, name: 'Day of Ashura', arabic: 'عاشوراء', type: 'important' },
  { month: 3, day: 12, name: 'Mawlid al-Nabi', arabic: 'المولد النبوي', type: 'holiday' },
  { month: 7, day: 27, name: 'Isra and Miraj', arabic: 'الإسراء والمعراج', type: 'important' },
  { month: 8, day: 15, name: 'Shab-e-Barat', arabic: 'ليلة النصف من شعبان', type: 'important' },
  { month: 9, day: 1, name: 'Ramadan Begins', arabic: 'بداية رمضان', type: 'holiday' },
  { month: 9, day: 27, name: 'Laylat al-Qadr', arabic: 'ليلة القدر', type: 'special' },
  { month: 10, day: 1, name: 'Eid al-Fitr', arabic: 'عيد الفطر', type: 'eid' },
  { month: 12, day: 8, name: 'Day of Arafah', arabic: 'يوم عرفة', type: 'important' },
  { month: 12, day: 10, name: 'Eid al-Adha', arabic: 'عيد الأضحى', type: 'eid' },
];

export function IslamicCalendarPage({ settings }: IslamicCalendarPageProps) {
  const navigate = useNavigate();
  const adjust = settings.hijriAdjustment ?? 0;
  const [currentDate] = useState(() => new Date());
  const hijriDate = useMemo(() => toHijri(currentDate, adjust), [currentDate, adjust]);
  const [viewMonth, setViewMonth] = useState(() => ({ year: hijriDate.year, month: hijriDate.month }));

  const prevMonth = () => {
    setViewMonth(prev => {
      if (prev.month === 1) {
        return { year: prev.year - 1, month: 12 };
      }
      return { ...prev, month: prev.month - 1 };
    });
  };

  const nextMonth = () => {
    setViewMonth(prev => {
      if (prev.month === 12) {
        return { year: prev.year + 1, month: 1 };
      }
      return { ...prev, month: prev.month + 1 };
    });
  };

  const daysInMonth = daysInHijriMonth(viewMonth.year, viewMonth.month, adjust);
  const monthStart = hijriToGregorian(viewMonth.year, viewMonth.month, 1, adjust);
  const monthEnd = hijriToGregorian(viewMonth.year, viewMonth.month, daysInMonth, adjust);
  const leadingBlanks = monthStart ? monthStart.getDay() : 0; // day 1 sits under its real weekday
  const gregorianRange =
    monthStart && monthEnd
      ? `${monthStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} to ${monthEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
      : '';
  const monthInfo = HIJRI_MONTHS[viewMonth.month - 1];
  const eventsThisMonth = ISLAMIC_EVENTS.filter(e => e.month === viewMonth.month);

  const getEventForDay = (day: number) => ISLAMIC_EVENTS.find(e => e.month === viewMonth.month && e.day === day);

  // Next five events, counting forward across the year boundary, with their Gregorian dates
  const upcomingEvents = useMemo(() => {
    const today = { year: hijriDate.year, month: hijriDate.month, day: hijriDate.day };
    return ISLAMIC_EVENTS.map((e) => {
      const passed = e.month < today.month || (e.month === today.month && e.day < today.day);
      const year = passed ? today.year + 1 : today.year;
      return { ...e, year, date: hijriToGregorian(year, e.month, e.day, adjust) };
    })
      .sort((a, b) => a.year - b.year || a.month - b.month || a.day - b.day)
      .slice(0, 5);
  }, [hijriDate, adjust]);

  return (
    <div className="min-h-screen page-backdrop pb-28">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-4 p-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-foreground">Islamic Calendar</h1>
            <p className="text-sm text-muted-foreground">Hijri Calendar</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Current Date Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-2xl gradient-primary text-primary-foreground"
        >
          <p className="text-primary-foreground/80 text-sm mb-1">Today's Date</p>
          <h2 className="text-3xl font-bold font-amiri">{HIJRI_MONTHS[hijriDate.month - 1]?.arabic}</h2>
          <p className="text-xl">{hijriDate.day} {HIJRI_MONTHS[hijriDate.month - 1]?.name} {hijriDate.year} AH</p>
          <p className="text-primary-foreground/80 mt-2">
            {currentDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </motion.div>

        {/* Calendar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-4">
            <Button variant="ghost" size="icon" onClick={prevMonth}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div className="text-center">
              <h3 className="font-bold text-foreground">{monthInfo?.name}</h3>
              <p className="text-xl font-amiri text-primary">{monthInfo?.arabic}</p>
              <p className="text-sm text-muted-foreground">{viewMonth.year} AH</p>
              {gregorianRange && <p className="mt-0.5 text-xs text-muted-foreground">{gregorianRange}</p>}
            </div>
            <Button variant="ghost" size="icon" onClick={nextMonth}>
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: leadingBlanks }, (_, i) => (
              <div key={`blank-${i}`} aria-hidden="true" />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const event = getEventForDay(day);
              const isToday = viewMonth.year === hijriDate.year && viewMonth.month === hijriDate.month && day === hijriDate.day;

              return (
                <motion.div
                  key={day}
                  whileHover={{ scale: 1.1 }}
                  className={`
                    relative aspect-square flex items-center justify-center rounded-lg text-sm cursor-pointer
                    ${isToday ? 'bg-primary text-primary-foreground font-bold' : 'hover:bg-muted'}
                    ${event?.type === 'eid' ? 'bg-gold/20 text-foreground' : ''}
                    ${event?.type === 'special' ? 'bg-[hsl(var(--gold)/0.2)] text-foreground' : ''}
                    ${event?.type === 'holiday' ? 'bg-primary/15 text-foreground' : ''}
                  `}
                >
                  {day}
                  {event && (
                    <div className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-primary" />
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Events This Month */}
        {eventsThisMonth.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-2"
          >
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <CalendarIcon className="w-4 h-4" />
              Events in {monthInfo?.name}
            </h3>
            {eventsThisMonth.map((event, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg border ${
                  event.type === 'eid' ? 'bg-gold/10 border-gold/30' :
                  event.type === 'special' ? 'bg-[hsl(var(--gold)/0.1)] border-[hsl(var(--gold)/0.3)]' :
                  'bg-card border-border'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">{event.name}</p>
                    <p className="text-sm font-amiri text-muted-foreground">{event.arabic}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-primary">{event.day}</p>
                    <p className="text-xs text-muted-foreground">{monthInfo?.name}</p>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* Upcoming Events */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-2"
        >
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <Star className="w-4 h-4 text-gold" />
            Upcoming Events
          </h3>
          {upcomingEvents.map((event, i) => (
            <div key={i} className="p-3 rounded-lg bg-card border border-border flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">{event.name}</p>
                <p className="text-sm font-amiri text-muted-foreground">{event.arabic}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-primary">
                  {event.day} {HIJRI_MONTHS[event.month - 1]?.name} {event.year}
                </p>
                {event.date && (
                  <p className="text-xs text-muted-foreground">
                    {event.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                )}
              </div>
            </div>
          ))}
        </motion.div>
        <p className="px-1 pb-2 text-xs text-muted-foreground">
          Dates follow the Umm al-Qura calendar. Where the moon is sighted locally the date can differ by a day; you can adjust it in Settings.
        </p>
      </div>
    </div>
  );
}
