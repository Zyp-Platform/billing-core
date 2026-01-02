import { useEffect, useRef } from 'react';

export const usePolling = (
  callback: () => void | Promise<void>,
  interval: number,
  enabled = true
) => {
  const savedCallback = useRef<(() => void | Promise<void>) | undefined>(undefined);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;

    const tick = () => {
      if (savedCallback.current) {
        savedCallback.current();
      }
    };

    const id = setInterval(tick, interval);
    return () => clearInterval(id);
  }, [interval, enabled]);
};
