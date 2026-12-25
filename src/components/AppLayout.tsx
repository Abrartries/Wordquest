import { Home, Map, Settings, Trophy, User, Users } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Logo } from './Logo';

const NAV = [
  { to: '/home', label: 'Home', Icon: Home },
  { to: '/levels', label: 'Levels', Icon: Map },
  { to: '/friends', label: 'Friends', Icon: Users },
  { to: '/leaderboard', label: 'Ranks', Icon: Trophy },
  { to: '/profile', label: 'Profile', Icon: User },
];

export function AppLayout() {
  // On phones the game screen hides the menus so the whole keyboard fits.
  const playing = useLocation().pathname === '/play';
  return (
    <div className={playing ? 'app app-playing' : 'app'}>
      <header className="topbar">
        <Link to="/home" className="logo-link">
          <Logo />
        </Link>
        <nav className="nav" aria-label="Main">
          {NAV.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} className="nav-item">
              <Icon size={20} aria-hidden />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <NavLink to="/settings" className="icon-button" aria-label="Settings">
          <Settings size={22} aria-hidden />
        </NavLink>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
