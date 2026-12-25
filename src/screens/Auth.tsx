import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { Card, ComingSoonButton } from '../components/ui';

export function Auth() {
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  return (
    <main className="page narrow">
      <Link to="/" className="logo-link center">
        <Logo />
      </Link>
      <Card>
        <div className="tabs" role="tablist">
          {(['signup', 'login'] as const).map((m) => (
            <button type="button" role="tab" aria-selected={mode === m} key={m} onClick={() => setMode(m)}>
              {m === 'signup' ? 'Sign up' : 'Log in'}
            </button>
          ))}
        </div>
        <h1 className="h2">{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
        <p className="notice">Accounts are not open yet. You can play as a guest today.</p>
        <fieldset className="form" disabled>
          {mode === 'signup' && (
            <label>
              Username
              <input type="text" autoComplete="username" />
            </label>
          )}
          <label>
            Email
            <input type="email" autoComplete="email" />
          </label>
          <label>
            Password
            <input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
          </label>
        </fieldset>
        <div className="stack">
          <ComingSoonButton>{mode === 'signup' ? 'Sign up' : 'Log in'}</ComingSoonButton>
          <Link to="/home" className="button button-primary">
            Play as guest
          </Link>
        </div>
      </Card>
    </main>
  );
}
