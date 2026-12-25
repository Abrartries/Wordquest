// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { GameProvider } from '../src/components/GameContext';
import { SettingsProvider } from '../src/components/SettingsContext';

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <SettingsProvider>
        <GameProvider>
          <App />
        </GameProvider>
      </SettingsProvider>
    </MemoryRouter>,
  );

const heading = (name: string | RegExp) => screen.getByRole('heading', { level: 1, name });

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe('all 11 screens open', () => {
  it.each([
    ['/', 'Guess the word. Climb the quest.'],
    ['/auth', 'Create your account'],
    ['/home', 'Your quest awaits'],
    ['/levels', 'Your quest map'],
    ['/play', 'Practice game'],
    ['/results', 'No finished game yet'],
    ['/leaderboard', 'Leaderboard'],
    ['/friends', 'Friends and challenges'],
    ['/profile', 'Guest'],
    ['/achievements', 'Achievements and rewards'],
    ['/settings', 'Settings'],
  ])('%s', (path, title) => {
    open(path);
    expect(heading(title)).toBeTruthy();
  });
});

describe('navigation and controls', () => {
  it('sends a locked level or a puzzle that does not exist back to the map', () => {
    for (const path of ['/play?level=master&puzzle=1', '/play?level=beginner&puzzle=11', '/play?level=nope']) {
      open(path);
      expect(heading('Your quest map')).toBeTruthy();
      cleanup();
    }
  });

  it('goes from welcome to the dashboard to the game', () => {
    open('/');
    fireEvent.click(screen.getByRole('link', { name: 'Play now' }));
    fireEvent.click(screen.getByRole('link', { name: 'Continue playing' }));
    expect(heading('Beginner 1')).toBeTruthy();
  });

  it('switches leaderboard tabs', () => {
    open('/leaderboard');
    fireEvent.click(screen.getByRole('tab', { name: 'Weekly' }));
    expect(screen.getByText(/since Monday/)).toBeTruthy();
  });

  it('switches between sign up and log in', () => {
    open('/auth');
    fireEvent.click(screen.getByRole('tab', { name: 'Log in' }));
    expect(heading('Welcome back')).toBeTruthy();
  });

  it('remembers settings after closing', () => {
    open('/settings');
    fireEvent.click(screen.getByRole('switch', { name: /Light theme/ }));
    expect(document.documentElement.dataset.theme).toBe('light');
    cleanup();
    open('/settings');
    expect((screen.getByRole('switch', { name: /Light theme/ }) as HTMLInputElement).checked).toBe(true);
  });
});
