import { describe, expect, it } from 'vitest';
import { LANGUAGE_KEY, loadLanguage, saveLanguage } from '../../utils/languagePreference';
import type { StorageGetter } from '../../lab/progress';

function memoryStorage(value?: string) {
  const data = new Map<string, string>();
  if (value !== undefined) data.set(LANGUAGE_KEY, value);
  const getStorage: StorageGetter = () => ({
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, saved) => void data.set(key, saved),
    removeItem: (key) => void data.delete(key),
  });
  return { data, getStorage };
}

describe('saved language', () => {
  it('is English on a first visit, and reading writes nothing', () => {
    const { data, getStorage } = memoryStorage();
    expect(loadLanguage(getStorage)).toBe('en');
    expect(data.size).toBe(0);
  });

  it.each(['tr', 'en'] as const)('keeps %s after a save', (language) => {
    const { getStorage } = memoryStorage();
    saveLanguage(getStorage, language);
    expect(loadLanguage(getStorage)).toBe(language);
  });

  it.each(['', 'de', 'TR', '"tr"', '{"language":', 'constructor'])('is English for the broken value %j', (value) => {
    expect(loadLanguage(memoryStorage(value).getStorage)).toBe('en');
  });

  it('works without storage', () => {
    const denied: StorageGetter = () => {
      throw new Error('SecurityError');
    };
    expect(loadLanguage(denied)).toBe('en');
    expect(() => saveLanguage(denied, 'tr')).not.toThrow();
  });
});
