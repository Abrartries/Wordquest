import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { Achievements } from './screens/Achievements';
import { Auth } from './screens/Auth';
import { Dashboard } from './screens/Dashboard';
import { Friends } from './screens/Friends';
import { Game } from './screens/Game';
import { Leaderboard } from './screens/Leaderboard';
import { Levels } from './screens/Levels';
import { Profile } from './screens/Profile';
import { Results } from './screens/Results';
import { Settings } from './screens/Settings';
import { Welcome } from './screens/Welcome';

export function App() {
  const { pathname, search } = useLocation();
  // Start each new page at the top.
  useEffect(() => {
    document.documentElement.scrollTop = 0;
  }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/auth" element={<Auth />} />
      <Route element={<AppLayout />}>
        <Route path="/home" element={<Dashboard />} />
        <Route path="/levels" element={<Levels />} />
        <Route path="/play" element={<Game key={search} />} />
        <Route path="/results" element={<Results />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/friends" element={<Friends />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
