import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown } from 'lucide-react';
import { SUPPORTED_LANGUAGES, persistLanguage, type SupportedLanguage } from '../i18n';
import { useAuth } from '../lib/auth-context';

// Chaque langue s'affiche dans sa propre écriture : on la reconnaît même quand
// l'interface est dans une langue qu'on ne lit pas.
const NAMES: Record<SupportedLanguage, string> = { ar: 'العربية', fr: 'Français', en: 'English' };

interface LanguageSwitcherProps {
  compact?: boolean;
  /** Toutes les langues visibles côte à côte (menu mobile) au lieu d'une liste déroulante. */
  inline?: boolean;
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ compact, inline, className }) => {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, updateProfile } = useAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const currentLang = i18n.language as SupportedLanguage;

  const handleSelect = async (lang: SupportedLanguage) => {
    setOpen(false);
    if (lang === currentLang) return;
    persistLanguage(lang);
    await i18n.changeLanguage(lang);
    if (isAuthenticated) {
      try {
        await updateProfile({ language: lang });
      } catch {
        // best-effort : l'interface reste dans la nouvelle langue même si la
        // synchronisation avec le compte échoue (ex: hors-ligne).
      }
    }
  };

  if (inline) {
    return (
      <div
        role="group"
        aria-label={t('language.label')}
        className={`flex items-center gap-2 w-full ${className ?? ''}`}
      >
        <div className="flex flex-1 gap-1.5">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const active = lang === currentLang;
            return (
              <button
                key={lang}
                onClick={() => handleSelect(lang)}
                aria-pressed={active}
                className={`flex-1 min-h-[40px] px-2 rounded-lg text-sm font-bold border transition-colors ${
                  active
                    ? 'bg-[#0C261B] text-white border-[#0C261B]'
                    : 'bg-white text-[#0C261B] border-[#D5C7B0] hover:bg-[#FAF6EE]'
                }`}
              >
                <span lang={lang}>{NAMES[lang]}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`relative ${className ?? ''}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 px-2.5 rounded-full border border-current/25 text-[#0C261B] hover:bg-[#FAF6EE] text-xs font-extrabold min-h-[36px] whitespace-nowrap"
        aria-label={`${t('language.label')} : ${NAMES[currentLang]}`}
        aria-expanded={open}
      >
        <span dir="ltr">{compact ? currentLang.toUpperCase() : NAMES[currentLang]}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute end-0 mt-1 w-40 bg-white border border-[#EAE1D2] rounded-xl shadow-lg z-50 overflow-hidden">
          {SUPPORTED_LANGUAGES.map((lang) => (
            <button
              key={lang}
              onClick={() => handleSelect(lang)}
              type="button"
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-bold !text-[#0C261B] hover:!bg-[#FAF6EE] text-start ${
                lang === currentLang ? 'bg-[#FAF6EE]' : ''
              }`}
            >
              <span className="w-8 text-center text-[11px] font-extrabold rounded-md bg-[#0C261B] text-[#E5AC44] py-0.5" dir="ltr">
                {lang.toUpperCase()}
              </span>
              <span lang={lang}>{NAMES[lang]}</span>
              {lang === currentLang && <Check className="ms-auto w-4 h-4 text-[#0C261B]" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
