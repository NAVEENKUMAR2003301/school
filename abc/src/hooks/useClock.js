import { useEffect, useState } from "react";

/**
 * useClock(interval)
 * Returns a Date that updates every `interval` ms. Used for live clock.
 */
export function useClock(interval = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}