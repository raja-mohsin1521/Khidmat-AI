import React, { createContext, useContext, useState, useCallback } from 'react';
import { strings } from '../utils/strings';

type Language = 'ur' | 'en';

interface LanguageContextType {
  lang: Language;
  toggle: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>('ur');

  const toggle = useCallback(() => {
    setLang((prev) => (prev === 'ur' ? 'en' : 'ur'));
  }, []);

  const t = useCallback((key: string): string => {
    const keys = key.split('.');
    let current: any = strings;
    
    for (const k of keys) {
      if (current[k]) {
        current = current[k];
      } else {
        return key;
      }
    }
    
    return current[lang] || current['en'] || key;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, toggle, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
