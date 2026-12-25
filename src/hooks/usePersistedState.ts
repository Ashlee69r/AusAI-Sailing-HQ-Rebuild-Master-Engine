import { useState, useEffect, useCallback, useRef } from 'react';

const SYNC_EVENT = 'ausai-storage-sync';

function isCompatibleShape<T>(parsed: unknown, defaultValue: T): parsed is T {
  if (parsed === null || parsed === undefined) return false;
  if (Array.isArray(defaultValue)) {
    return Array.isArray(parsed);
  }
  if (typeof defaultValue === 'object' && defaultValue !== null) {
    return typeof parsed === 'object' && !Array.isArray(parsed);
  }
  return typeof parsed === typeof defaultValue;
}

function readPersistedValue<T>(storageKey: string, defaultValue: T): T {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved !== null) {
      const parsed: unknown = JSON.parse(saved);
      if (isCompatibleShape(parsed, defaultValue)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to defaultValue if storage is unavailable or corrupted
  }
  return defaultValue;
}

export function usePersistedState<T>(
  key: string,
  defaultValue: T
): [T, (val: T | ((prev: T) => T)) => void, () => void] {
  const storageKey = `ausai_hq_${key}`;
  const defaultRef = useRef(defaultValue);

  const [state, setStateInternal] = useState<T>(() =>
    readPersistedValue(storageKey, defaultValue)
  );

  const setState = useCallback(
    (val: T | ((prev: T) => T)) => {
      setStateInternal((prev) => {
        const next = typeof val === 'function' ? (val as (p: T) => T)(prev) : val;
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
          queueMicrotask(() => {
            window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key: storageKey } }));
          });
        } catch {
          // Ignore quota errors
        }
        return next;
      });
    },
    [storageKey]
  );

  useEffect(() => {
    const handleSync = (e: Event) => {
      const customEvent = e as CustomEvent<{ key?: string }>;
      if (!customEvent.detail?.key || customEvent.detail.key === storageKey) {
        const fresh = readPersistedValue(storageKey, defaultRef.current);
        setStateInternal((prev) => {
          try {
            return JSON.stringify(prev) === JSON.stringify(fresh) ? prev : fresh;
          } catch {
            return fresh;
          }
        });
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === storageKey) {
        setStateInternal(readPersistedValue(storageKey, defaultRef.current));
      }
    };

    window.addEventListener(SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, [storageKey]);

  const reset = useCallback(() => {
    try {
      window.localStorage.removeItem(storageKey);
      window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key: storageKey } }));
    } catch {
      // Ignore
    }
    setStateInternal(defaultRef.current);
  }, [storageKey]);

  return [state, setState, reset];
}
