// The chosen site language, kept under its own key so a QA Lab progress reset does not touch it.
import type { StorageGetter } from '../lab/progress';
import type { Language } from '../types';

export const LANGUAGE_KEY = 'site-language';

/** English on a first visit and whenever the saved value cannot be read or is not a known language. */
export function loadLanguage(getStorage: StorageGetter): Language {
  try {
    return getStorage().getItem(LANGUAGE_KEY) === 'tr' ? 'tr' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguage(getStorage: StorageGetter, language: Language): void {
  try {
    getStorage().setItem(LANGUAGE_KEY, language);
  } catch {
    // Storage is unavailable or full; the choice then lasts until the page is closed.
  }
}
