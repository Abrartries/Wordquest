// @vitest-environment jsdom
// Plays whole games through the screen, the way a person would.
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { GameProvider } from '../src/components/GameContext';
import { SettingsProvider } from '../src/components/SettingsContext';
import { newSave } from '../src/game/progress';

const open = (path = '/play') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <SettingsProvider>
        <GameProvider>
          <App />
        </GameProvider>
      </SettingsProvider>
    </MemoryRouter>,
  );

const type = (word: string) => [...word].forEach((key) => fireEvent.keyDown(window, { key }));
const enter = () => fireEvent.keyDown(window, { key: 'Enter' });
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const save = () => JSON.parse(window.localStorage.getItem('wordquest.save.v2')!);
const saved = () => save().games.practice;
const heading = (name: string) => screen.findByRole('heading', { level: 1, name }, { timeout: 3000 });

beforeEach(() => {
  window.localStorage.clear();
  // No animation, so tests do not have to wait for tiles to turn.
  window.localStorage.setItem('wordquest.settings.v1', JSON.stringify({ reduceMotion: true }));
  const start = newSave();
  start.games.practice = { mode: null, answer: 'plant', attempts: 6, guesses: [], replay: false, startedAt: Date.now() };
  window.localStorage.setItem('wordquest.save.v2', JSON.stringify(start));
});
afterEach(cleanup);

/** Types a guess and waits until its tiles have turned (the game ignores typing until then). */
async function submit(word: string, number: number) {
  type(word);
  enter();
  await screen.findByText(new RegExp(`^Guess ${number} of`));
}
const onScreenGuessDone = () => screen.findByText(/^Guess 1 of/);

describe('playing on the game screen', () => {
  it('wins using the computer keyboard and shows the result', async () => {
    open();
    await submit('crane', 1);
    expect(screen.getByText('5 left')).toBeTruthy();
    type('slant');
    fireEvent.keyDown(window, { key: 'Backspace' });
    fireEvent.keyDown(window, { key: 'Backspace' });
    fireEvent.keyDown(window, { key: 'Backspace' });
    fireEvent.keyDown(window, { key: 'Backspace' });
    fireEvent.keyDown(window, { key: 'Backspace' });
    type('plant');
    enter();
    expect(await heading('You got it!')).toBeTruthy();
    expect(screen.getByText('Solved on attempt 2 of 6')).toBeTruthy();
  });

  it('plays with the on-screen keyboard and colours the keys', async () => {
    open();
    ['C', 'R', 'A', 'N', 'E'].forEach((k) => click(k));
    click('Enter');
    await onScreenGuessDone();
    expect(screen.getByRole('button', { name: 'A, right letter, right place' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'C, not in the word' })).toBeTruthy();
    click('P');
    click('Delete');
    expect(saved().guesses).toEqual(['crane']);
  });

  it('explains a rejected word and keeps the attempt', () => {
    open();
    type('pla');
    enter();
    expect(screen.getByRole('alert').textContent).toBe('Not enough letters');
    type('qq');
    enter();
    expect(screen.getByRole('alert').textContent).toBe('Not in the word list');
    expect(saved().guesses).toEqual([]);
  });

  it('loses after six guesses and reveals the word', async () => {
    open();
    const words = ['crane', 'jumbo', 'slant', 'chant', 'grant', 'giant'];
    for (const [i, word] of words.entries()) await submit(word, i + 1);
    expect(await heading('Out of tries')).toBeTruthy();
    expect(screen.getByText('PLANT')).toBeTruthy();
  });

  it('keeps an unfinished game after reloading', async () => {
    open();
    await submit('crane', 1);
    cleanup();
    open('/home');
    fireEvent.click(screen.getByRole('link', { name: 'Continue playing' }));
    expect(screen.getByText('5 left')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'N, right letter, right place' })).toBeTruthy();
  });

  it('starts a new word with Play again', async () => {
    open();
    type('plant');
    enter();
    await heading('You got it!');
    fireEvent.click(screen.getByRole('link', { name: 'Play again' }));
    expect(screen.getByText('6 left')).toBeTruthy();
    expect(saved().answer).not.toBe('plant');
  });
});

describe('playing a level puzzle', () => {
  const answerFor = (key: string) => save().games[key].answer as string;

  it('awards points once, and nothing for a replay', async () => {
    open('/play?level=beginner&puzzle=1');
    const word = answerFor('beginner-0');
    expect(word).toHaveLength(3);
    type(word);
    enter();
    await heading('You got it!');
    expect(screen.getByText('Points earned')).toBeTruthy();
    expect(save().progress.totalPoints).toBe(120);
    cleanup();

    open('/play?level=beginner&puzzle=1');
    expect(screen.getByText(/Replay, no points/)).toBeTruthy();
    type(word);
    enter();
    await heading('You got it!');
    expect(screen.getByText('This was a replay, so it earns no points.')).toBeTruthy();
    expect(save().progress.totalPoints).toBe(120);
    expect(save().progress.gamesPlayed).toBe(1);
  });

  it('moves on with Next puzzle and shows the tick on the map', async () => {
    open('/play?level=beginner&puzzle=1');
    type(answerFor('beginner-0'));
    enter();
    await heading('You got it!');
    fireEvent.click(screen.getByRole('link', { name: 'Next puzzle' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Beginner 2' })).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: 'Back to levels' }));
    expect(screen.getByRole('link', { name: 'Beginner puzzle 1, solved for 120 points. Replay' })).toBeTruthy();
    expect(screen.getByText('1 of 10 solved')).toBeTruthy();
  });

  it('cannot be reset by leaving and coming back', async () => {
    open('/play?level=beginner&puzzle=1');
    const word = answerFor('beginner-0');
    const wrong = word === 'cat' ? 'dog' : 'cat';
    await submit(wrong, 1);
    cleanup();
    open('/play');
    cleanup();
    open('/play?level=beginner&puzzle=1');
    expect(answerFor('beginner-0')).toBe(word);
    expect(screen.getByText('5 left')).toBeTruthy();
  });
});
