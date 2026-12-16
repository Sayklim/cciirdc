import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import HttpBackend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

export const SUPPORTED_LANGUAGES = ['am', 'en'] as const;
export type AppLanguage = typeof SUPPORTED_LANGUAGES[number];
const LANGUAGE_KEY = 'cciirdc_lang';

i18n
    .use(HttpBackend)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        supportedLngs: [...SUPPORTED_LANGUAGES],
        fallbackLng: 'am',
        load: 'languageOnly',
        debug: false,
        interpolation: {
            escapeValue: false
        },
        // The visitor's last choice is remembered. First-time visitors get Amharic (the site default),
        // not the browser language, to keep the institution's current behavior.
        detection: {
            order: ['localStorage'],
            lookupLocalStorage: LANGUAGE_KEY,
            caches: ['localStorage'],
        },
        backend: {
            loadPath: '/locales/{{lng}}/{{ns}}.json',
        }
    });

// Keep <html lang> in step with the UI language (screen readers, hyphenation, font selection).
const syncHtmlLang = (lng?: string) => {
    if (typeof document !== 'undefined') document.documentElement.lang = lng === 'en' ? 'en' : 'am';
};
syncHtmlLang(i18n.language);
i18n.on('languageChanged', syncHtmlLang);

export default i18n;
