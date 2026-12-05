import { describe, expect, it } from 'vitest';
import { createSafeStorage } from '../utils/safeStorage';
import { sanitizeUserName } from '../utils/sanitize';

describe('iframe safety: sanitizeUserName & safeStorage', () => {
  it('strips dangerous HTML/script/XSS characters and trims whitespace', () => {
    expect(sanitizeUserName('<script>alert("xss")</script> Budi   Santoso')).toBe(
      'scriptalert(xss)script Budi Santoso'
    );
    expect(sanitizeUserName('   Rina & Andi; \\/`"\'  ')).toBe('Rina Andi');
    expect(sanitizeUserName('A'.repeat(80), 48).length).toBe(48);
  });

  it('falls back seamlessly to in-memory Map when localStorage throws SecurityError', () => {
    const throwingBackend = {
      getItem: () => {
        throw new Error('SecurityError: blocked in sandboxed iframe');
      },
      setItem: () => {
        throw new Error('SecurityError: blocked in sandboxed iframe');
      },
      removeItem: () => {
        throw new Error('SecurityError: blocked in sandboxed iframe');
      },
    };

    const storage = createSafeStorage(throwingBackend);
    expect(storage.getItem('k1')).toBeNull();
    storage.setItem('k1', 'nilai-aman');
    expect(storage.getItem('k1')).toBe('nilai-aman');
    storage.removeItem('k1');
    expect(storage.getItem('k1')).toBeNull();
  });
});
