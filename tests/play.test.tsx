// @vitest-environment jsdom
// Plays whole games through the screen, the way a person would.
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { GameProvider } from '../src/components/GameContext';
import { SettingsProvider } from '../src/components/SettingsContext';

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
const saved = () => JSON.parse(window.localStorage.getItem('wordquest.game.v1')!).game;
const heading = (name: string) => screen.findByRole('heading', { level: 1, name }, { timeout: 3000 });

beforeEach(() => {
  window.localStorage.clear();
  // No animation, so tests do not have to wait for tiles to turn.
  window.localStorage.setItem('wordquest.settings.v1', JSON.stringify({ reduceMotion: true }));
  window.localStorage.setItem('wordquest.game.v1', JSON.stringify({ game: { answer: 'plant', attempts: 6, guesses: [] }, recent: [] }));
});
afterEach(cleanup);

const settle = () => new Promise((r) => setTimeout(r, 10));

describe('playing on the game screen', () => {
  it('wins using the computer keyboard and shows the result', async () => {
    open();
    type('crane');
    enter();
    await settle();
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
    await settle();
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
    for (const word of ['crane', 'jumbo', 'slant', 'chant', 'grant', 'giant']) {
      type(word);
      enter();
      await settle();
    }
    expect(await heading('Out of tries')).toBeTruthy();
    expect(screen.getByText('PLANT')).toBeTruthy();
  });

  it('keeps an unfinished game after reloading', async () => {
    open();
    type('crane');
    enter();
    await settle();
    cleanup();
    open('/home');
    fireEvent.click(screen.getByRole('link', { name: 'Continue your game' }));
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
