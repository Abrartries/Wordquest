// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { SettingsProvider } from '../src/components/SettingsContext';

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <SettingsProvider>
        <App />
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
    ['/play', 'Beginner'],
    ['/results', 'You got it!'],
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
  it('goes from welcome to the dashboard to the game', () => {
    open('/');
    fireEvent.click(screen.getByRole('link', { name: 'Play now' }));
    fireEvent.click(screen.getByRole('link', { name: 'Continue playing' }));
    expect(heading('Beginner')).toBeTruthy();
  });

  it('does not open a locked level from its address', () => {
    open('/play?level=master');
    expect(heading('Beginner')).toBeTruthy();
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
