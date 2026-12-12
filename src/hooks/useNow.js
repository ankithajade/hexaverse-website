import { useEffect, useState } from 'react';

/** Current time, refreshed every `ms` (used for countdowns and live badges). */
export function useNow(ms = 60000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}
