import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, loadSettings, newPlayerProgress, saveSettings, winRateLabel } from '../src/data/storage';
import { formatCountdown, msUntilNextDaily } from '../src/game/daily';
import { getLevelStatuses } from '../src/game/levels';

describe('levels', () => {
  const none = newPlayerProgress().solved;

  it('starts with only Beginner unlocked', () => {
    const statuses = getLevelStatuses(none);
    expect(statuses.filter((s) => !s.locked).map((s) => s.level.id)).toEqual(['beginner']);
    expect(statuses[0].current).toBe(true);
    expect(statuses[1].lockReason).toBe('Solve 7 more Beginner puzzles to unlock Easy.');
    expect(statuses[2].lockReason).toBe('Solve 7 more Easy puzzles to unlock Intermediate.');
  });

  it('unlocks the next level at 7 solves, not before', () => {
    expect(getLevelStatuses({ ...none, beginner: 6 })[1].locked).toBe(true);
    const unlocked = getLevelStatuses({ ...none, beginner: 7 });
    expect(unlocked[1].locked).toBe(false);
    expect(unlocked[1].current).toBe(true);
    expect(unlocked[2].locked).toBe(true);
  });

  it('marks a level completed at 10 solves', () => {
    expect(getLevelStatuses({ ...none, beginner: 10 })[0].completed).toBe(true);
  });
});

describe('daily countdown', () => {
  it('counts to midnight UTC', () => {
    expect(formatCountdown(msUntilNextDaily(new Date('2026-12-25T23:59:30Z')))).toBe('00:00:30');
    expect(formatCountdown(msUntilNextDaily(new Date('2026-12-31T00:00:00Z')))).toBe('24:00:00');
  });
  it('is the same moment whatever the time zone', () => {
    expect(msUntilNextDaily(new Date('2026-12-25T20:00:00-08:00'))).toBe(msUntilNextDaily(new Date('2026-12-26T04:00:00Z')));
  });
});

describe('saved settings', () => {
  afterEach(() => vi.unstubAllGlobals());

  function fakeStorage() {
    const items = new Map<string, string>();
    return { getItem: (k: string) => items.get(k) ?? null, setItem: (k: string, v: string) => void items.set(k, v) };
  }

  it('saves and loads', () => {
    vi.stubGlobal('window', { localStorage: fakeStorage() });
    saveSettings({ theme: 'light', colourBlind: true, reduceMotion: false });
    expect(loadSettings()).toEqual({ theme: 'light', colourBlind: true, reduceMotion: false });
  });
  it('falls back to defaults when storage is damaged or blocked', () => {
    vi.stubGlobal('window', { localStorage: { getItem: () => 'not json' } });
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
    vi.stubGlobal('window', {});
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });
  it('shows a dash for win rate before any game', () => {
    expect(winRateLabel(newPlayerProgress())).toBe('–');
  });
});
