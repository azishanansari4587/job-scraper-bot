import { createContext, useContext } from 'react';
import { DICT } from './i18n';

export const PortalContext = createContext({ lang: 'en', t: DICT.en });

/** Returns { lang, t } where t(key) falls back to English when a Hindi string is missing. */
export const usePortal = () => useContext(PortalContext);

export const makeT = (lang) => new Proxy({}, { get: (_, key) => DICT[lang][key] ?? DICT.en[key] });
