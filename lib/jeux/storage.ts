'use client';
import { useCallback, useEffect, useState } from 'react';

/** Lecture / écriture JSON dans localStorage, tolérante (mode privé, quota). */
export function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

/**
 * Hook d'état persisté dans localStorage : la valeur initiale est `fallback`
 * côté serveur et au premier rendu, puis la valeur stockée après montage
 * (`ready` passe à true). Les mises à jour sont écrites tout de suite.
 */
export function useLocalList<T>(key: string, fallback: T): [T, (updater: (prev: T) => T) => void, boolean] {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setValue(readJson<T>(key, fallback));
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const update = useCallback(
    (updater: (prev: T) => T) => {
      setValue((prev) => {
        const next = updater(prev);
        writeJson(key, next);
        return next;
      });
    },
    [key],
  );
  return [value, update, ready];
}

export function newLocalId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
