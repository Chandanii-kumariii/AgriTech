import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { en } from './en.js';
import { hi } from './hi.js';

const STORAGE_KEY = 'kisaniq_language';
const DICTIONARIES = { en, hi };

const LanguageContext = createContext(null);

function getInitialLanguage() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'hi') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

function resolvePath(obj, path) {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

function interpolate(template, vars) {
  if (typeof template !== 'string' || !vars) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    vars[key] !== undefined ? String(vars[key]) : ''
  );
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(getInitialLanguage);

  const setLanguage = useCallback((nextLang) => {
    if (nextLang !== 'en' && nextLang !== 'hi') return;
    setLanguageState(nextLang);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const dict = DICTIONARIES[language] || en;

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = dict.meta.title;
  }, [language, dict.meta.title]);

  const t = useCallback(
    (path, vars) => {
      const value = resolvePath(dict, path) ?? resolvePath(en, path) ?? path;
      return interpolate(value, vars);
    },
    [dict]
  );

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      dict,
      t,
    }),
    [language, setLanguage, dict, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
