import { createContext, ReactNode, useCallback, useLayoutEffect, useMemo, useState } from "react";
import { copy, Copy, Language } from "../config/translation";
import { readSaved, save } from "../utils/storage";

interface LanguageContextType {
  language: Language;
  /** Copy for the current language. */
  c: Copy;
  /** Copy for the other language, used on the bilingual stop plates. */
  other: Copy;
  toggleLanguage: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LanguageContextProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = readSaved("language");
    if (saved === "en" || saved === "he") return saved;
    return navigator.language.toLowerCase().startsWith("he") ? "he" : "en";
  });

  useLayoutEffect(() => {
    save("language", language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === "he" ? "rtl" : "ltr";
  }, [language]);

  const toggleLanguage = useCallback(
    () => setLanguage((current) => (current === "en" ? "he" : "en")),
    []
  );

  const value = useMemo(
    () => ({
      language,
      c: copy[language],
      other: copy[language === "en" ? "he" : "en"],
      toggleLanguage,
    }),
    [language, toggleLanguage]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export { LanguageContextProvider as default, LanguageContext };
