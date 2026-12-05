/**
 * Iframe-safe storage adapter.
 * Falls back transparently to an in-memory Map whenever window.localStorage
 * throws a SecurityError (e.g., sandboxed iframe without allow-same-origin).
 */

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createSafeStorage(backend?: StorageLike | null): StorageLike {
  const memoryFallback = new Map<string, string>();

  const resolveBackend = (): StorageLike | null => {
    if (backend !== undefined) return backend;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
      }
    } catch {
      return null;
    }
    return null;
  };

  return {
    getItem(key: string): string | null {
      const store = resolveBackend();
      if (store) {
        try {
          const val = store.getItem(key);
          if (val !== null) return val;
        } catch {
          // Fall back to in-memory store
        }
      }
      return memoryFallback.has(key) ? (memoryFallback.get(key) ?? null) : null;
    },

    setItem(key: string, value: string): void {
      memoryFallback.set(key, value);
      const store = resolveBackend();
      if (store) {
        try {
          store.setItem(key, value);
        } catch {
          // Silently retain value in memoryFallback
        }
      }
    },

    removeItem(key: string): void {
      memoryFallback.delete(key);
      const store = resolveBackend();
      if (store) {
        try {
          store.removeItem(key);
        } catch {
          // Silently ignore storage error
        }
      }
    },
  };
}

export const safeStorage = createSafeStorage();
