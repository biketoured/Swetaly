// Interface texts (architecture rule 9): every UI string goes through a key; one file per UI language.
// Swedish is the default; English menus fall back to Swedish content (v1 content is Swedish only).
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import sv from './locales/sv.json';
import en from './locales/en.json';

void i18n.use(initReactI18next).init({
  resources: { sv: { translation: sv }, en: { translation: en } },
  lng: 'sv',
  fallbackLng: 'sv',
  interpolation: { escapeValue: false },
});

export default i18n;
