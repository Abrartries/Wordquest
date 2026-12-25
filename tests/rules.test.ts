import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, loadSave, loadSettings, saveSettings, storeSave } from '../src/data/storage';
import { formatCountdown, msUntilNextDaily } from '../src/game/daily';
import { getLevelStatuses, lettersForPuzzle, LEVELS } from '../src/game/levels';
import { newProgress, newSave, solvedCounts, winRateLabel } from '../src/game/progress';

describe('levels', () => {
  const none = solvedCounts(newProgress());

  it('gets longer words within a level', () => {
    const lengths = (i: number) => Array.from({ length: 10 }, (_, n) => lettersForPuzzle(LEVELS[i], n)).join('');
    expect(lengths(0)).toBe('3333344444');
    expect(lengths(5)).toBe('5556677788');
  });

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
    saveSettings({ ...DEFAULT_SETTINGS, theme: 'light', colourBlind: true });
    expect(loadSettings()).toEqual({ ...DEFAULT_SETTINGS, theme: 'light', colourBlind: true });
  });
  it('falls back to defaults when storage is damaged or blocked', () => {
    vi.stubGlobal('window', { localStorage: { getItem: () => 'not json' } });
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
    vi.stubGlobal('window', {});
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });
  it('shows a dash for win rate before any game', () => {
    expect(winRateLabel(newProgress())).toBe('–');
  });
});

describe('saved progress', () => {
  afterEach(() => vi.unstubAllGlobals());

  function fakeStorage(start: Record<string, string> = {}) {
    const items = new Map(Object.entries(start));
    vi.stubGlobal('window', {
      localStorage: { getItem: (k: string) => items.get(k) ?? null, setItem: (k: string, v: string) => void items.set(k, v) },
    });
  }

  it('comes back after reloading', () => {
    fakeStorage();
    const save = newSave();
    save.progress.totalPoints = 120;
    storeSave(save);
    expect(loadSave().progress.totalPoints).toBe(120);
  });

  it('starts fresh if the stored data is damaged', () => {
    fakeStorage({ 'wordquest.save.v2': '{"version":2,"progress":{}}' });
    expect(loadSave()).toEqual(newSave());
  });

  it('keeps an unfinished practice game from the previous version', () => {
    fakeStorage({ 'wordquest.game.v1': JSON.stringify({ game: { answer: 'plant', attempts: 6, guesses: ['crane'] } }) });
    expect(loadSave().games.practice.guesses).toEqual(['crane']);
  });
});
