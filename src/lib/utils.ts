import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

/**
 * Picks the Amharic value when the UI is Amharic and a translation exists (non-empty text or list);
 * otherwise falls back to the English value so pages never show blank headings.
 */
export function pickLang<T>(isAmharic: boolean, am: T | undefined | null, en: T): T {
    const empty = am == null || am === '' || (Array.isArray(am) && am.length === 0);
    return isAmharic && !empty ? (am as T) : en;
}
