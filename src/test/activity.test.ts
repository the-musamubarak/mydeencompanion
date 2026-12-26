import { describe, expect, it } from 'vitest';
import { defaultSettings, type UserSettings } from '@/hooks/useLocalStorage';
import { dayKey, effectiveStreak, previousDay, recordAzkar, recordTasbeeh, recordVerseHeard, recordVerseRead } from '@/services/activity';

const at = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h);
const base: UserSettings = { ...defaultSettings, name: 'Test' };

describe('reading progress and streak', () => {
  it('counts a verse once a day, however often it is read', () => {
    let s = recordVerseRead(base, 18, 1, at(2026, 12, 1));
    s = recordVerseRead(s, 18, 1, at(2026, 12, 1, 20));
    s = recordVerseRead(s, 18, 2, at(2026, 12, 1, 21));
    expect(s.dailyReadingProgress?.['2026-12-01'].verses).toBe(2);
    expect(s.activity?.['2026-12-01']).toMatchObject({ v: 2, s: { 18: 2 } });
    // the next day the same verse counts again
    s = recordVerseRead(s, 18, 1, at(2026, 12, 2));
    expect(s.dailyReadingProgress?.['2026-12-02'].verses).toBe(1);
  });

  it('grows the streak on consecutive days, keeps it within a day, and restarts after a gap', () => {
    let s = recordVerseRead(base, 1, 1, at(2026, 12, 1));
    expect(s.currentStreak).toBe(1);
    s = recordVerseRead(s, 1, 2, at(2026, 12, 1, 22));
    expect(s.currentStreak).toBe(1);
    s = recordVerseRead(s, 1, 3, at(2026, 12, 2));
    s = recordVerseRead(s, 1, 4, at(2026, 12, 3));
    expect(s.currentStreak).toBe(3);
    expect(s.longestStreak).toBe(3);
    s = recordVerseRead(s, 1, 5, at(2026, 12, 6));
    expect(s.currentStreak).toBe(1);
    expect(s.longestStreak).toBe(3);
  });

  it('crosses month and year boundaries', () => {
    expect(previousDay('2027-01-01')).toBe('2026-12-31');
    expect(previousDay('2026-03-01')).toBe('2026-02-28');
    let s = recordVerseRead(base, 1, 1, at(2026, 12, 31));
    s = recordVerseRead(s, 1, 2, at(2027, 1, 1));
    expect(s.currentStreak).toBe(2);
  });

  it('shows a broken streak as 0 before the reader opens the app again', () => {
    const s = recordVerseRead(base, 1, 1, at(2026, 12, 1));
    expect(effectiveStreak(s, at(2026, 12, 1))).toBe(1);
    expect(effectiveStreak(s, at(2026, 12, 2))).toBe(1); // still time to read today
    expect(effectiveStreak(s, at(2026, 12, 3))).toBe(0);
  });

  it('listening keeps the streak; tasbeeh and azkar are logged for the wraps', () => {
    let s = recordVerseHeard(base, 36, at(2026, 12, 1));
    s = recordVerseHeard(s, 36, at(2026, 12, 2));
    expect(s.currentStreak).toBe(2);
    s = recordTasbeeh(s, 33, at(2026, 12, 2));
    s = recordAzkar(s, 3, at(2026, 12, 2));
    expect(s.activity?.[dayKey(at(2026, 12, 2))]).toMatchObject({ l: 1, t: 33, a: 3, s: { 36: 1 } });
  });
});
