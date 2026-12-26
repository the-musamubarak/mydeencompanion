import { describe, expect, it } from 'vitest';
import { defaultSettings, type UserSettings } from '@/hooks/useLocalStorage';
import { recordTasbeeh, recordVerseHeard, recordVerseRead } from '@/services/activity';
import { availableWraps, computeWrap, periodId, wrapsDue } from '@/services/wrap';

const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12);

function november(): UserSettings {
  let s: UserSettings = { ...defaultSettings, name: 'Aisha' };
  // 1–5 Nov: Al-Kahf every day (a 5-day run); 20 Nov: Ya-Sin heard; 21 Nov: tasbeeh only
  for (let d = 1; d <= 5; d++) for (let v = 1; v <= 10; v++) s = recordVerseRead(s, 18, v, at(2026, 11, d));
  for (let i = 0; i < 4; i++) s = recordVerseHeard(s, 36, at(2026, 11, 20));
  s = recordTasbeeh(s, 99, at(2026, 11, 21));
  return s;
}

describe('wraps', () => {
  it('sums a month: Quran days, verses, top surah, longest run, best day, dhikr', () => {
    const w = computeWrap(november(), { kind: 'month', year: 2026, month: 11 }, at(2026, 12, 3));
    expect(w.daysInPeriod).toBe(30);
    expect(w.quranDays).toBe(6);
    expect(w.activeDays).toBe(7);
    expect(w.versesRead).toBe(50);
    expect(w.versesHeard).toBe(4);
    expect(w.topSurahs.map((t) => t.surah.name)).toEqual(['Al-Kahf', 'Ya-Sin']);
    expect(w.longestRun).toBe(5);
    expect(w.tasbeeh).toBe(99);
    expect(w.inProgress).toBe(false);
    expect(w.rhythm.filter(Boolean).length).toBe(6);
  });

  it('invites the reader to last month’s wrap in the first week only, until opened', () => {
    const s = november();
    expect(wrapsDue(s, at(2026, 11, 25)).map(periodId)).toEqual([]);
    expect(wrapsDue(s, at(2026, 12, 3)).map(periodId)).toContain('2026-11');
    expect(wrapsDue(s, at(2026, 12, 9)).map(periodId)).not.toContain('2026-11');
    expect(wrapsDue({ ...s, seenWraps: ['2026-11'] }, at(2026, 12, 3)).map(periodId)).not.toContain('2026-11');
  });

  it('opens the year on 1 December and invites again in January for the final numbers', () => {
    const s = november();
    expect(wrapsDue(s, at(2026, 11, 30)).map(periodId)).not.toContain('2026');
    expect(wrapsDue(s, at(2026, 12, 1)).map(periodId)[0]).toBe('2026');
    const seenEarly = { ...s, seenWraps: ['2026-early'] };
    expect(wrapsDue(seenEarly, at(2026, 12, 20)).map(periodId)).not.toContain('2026');
    expect(wrapsDue(seenEarly, at(2027, 1, 10)).map(periodId)).toContain('2026');
    expect(wrapsDue(s, at(2027, 2, 2)).map(periodId)).not.toContain('2026');
    expect(computeWrap(s, { kind: 'year', year: 2026 }, at(2026, 12, 1)).inProgress).toBe(true);
  });

  it('lists past wraps newest first, the year only from December', () => {
    const s = november();
    expect(availableWraps(s, at(2026, 11, 28)).map(periodId)).toEqual([]);
    expect(availableWraps(s, at(2026, 12, 2)).map(periodId)).toEqual(['2026', '2026-11']);
  });
});
