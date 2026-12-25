import { useEffect, useState } from 'react';
import { formatCountdown, msUntilNextDaily } from '../game/daily';

export function DailyCountdown() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <span className="countdown">{formatCountdown(msUntilNextDaily(now))}</span>;
}
