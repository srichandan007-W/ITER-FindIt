/**
 * Single centralized localStorage persistence adapter.
 * No component should call window.localStorage directly.
 * Replace this layer with Flask REST API calls when the backend is ready.
 */

const PREFIX = 'iter_findit_v2_';

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Gracefully ignore storage quota issues in prototype mode
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    // ignore
  }
}
