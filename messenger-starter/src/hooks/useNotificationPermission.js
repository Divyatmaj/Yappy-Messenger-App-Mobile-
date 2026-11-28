import { useCallback, useEffect, useState } from 'react';
import { getPermission, requestPermission } from '../notifications';
import useAppActive from './useAppActive';

/**
 * Notification permission, re-checked each time the app comes back to the
 * foreground (it may have been turned off in Settings meanwhile).
 * `permission` is null until known.
 */
export default function useNotificationPermission() {
  const [permission, setPermission] = useState(null);
  const appActive = useAppActive();

  useEffect(() => {
    if (!appActive) return;
    let cancelled = false;
    getPermission().then((value) => !cancelled && setPermission(value));
    return () => {
      cancelled = true;
    };
  }, [appActive]);

  const request = useCallback(async () => {
    const value = await requestPermission();
    setPermission(value);
    return value;
  }, []);

  return { permission, request };
}
