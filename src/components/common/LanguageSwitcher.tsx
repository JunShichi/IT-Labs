import React from 'react';
import { useTranslation } from '../../i18n';

interface LanguageSwitcherProps {
  className?: string;
  variant?: 'pill' | 'select' | 'compact';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  className = '',
  variant = 'compact',
}) => {
  const { language, setLanguage, supportedLanguages } = useTranslation();

  // If there are exactly 2 languages, a quick 1-click toggle is the most ergonomic UX
  if (variant === 'compact' && supportedLanguages.length === 2) {
    const nextLang = language === 'en' ? 'id' : 'en';
    const nextLabel = nextLang === 'en' ? 'EN' : 'ID';
    const currentLabel = language === 'en' ? 'EN' : 'ID';

    return (
      <button
        type="button"
        onClick={() => setLanguage(nextLang)}
        className={`flex items-center gap-1 px-2 py-1 rounded-lg bg-[#222a3d]/80 hover:bg-[#2d3449] border border-[#3f4850]/60 hover:border-[#93ccff]/50 text-[#dae2fd] text-[11px] font-code font-bold transition-all shadow-sm active:scale-95 cursor-pointer shrink-0 ${className}`}
        title={`Ganti bahasa / Switch language to ${nextLang === 'en' ? 'English' : 'Bahasa Indonesia'}`}
        aria-label="Pilih bahasa / Switch language"
      >
        <span className="material-symbols-outlined text-[15px] text-[#93ccff]">translate</span>
        <span className="text-[#93ccff]">{currentLabel}</span>
        <span className="opacity-40 text-[9px]">/</span>
        <span className="text-[#89929b] text-[10px] hover:text-[#dae2fd]">{nextLabel}</span>
      </button>
    );
  }

  // Pill variant with separate buttons for each supported language
  if (variant === 'pill') {
    return (
      <div className={`inline-flex items-center p-0.5 rounded-lg bg-[#060e20] border border-[#3f4850]/60 shrink-0 ${className}`}>
        {supportedLanguages.map((l) => {
          const isActive = language === l.code;
          return (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code)}
              className={`px-2 py-1 rounded-md text-[11px] font-code font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#3198dc] text-white shadow-sm'
                  : 'text-[#89929b] hover:text-[#dae2fd] hover:bg-[#222a3d]/50'
              }`}
            >
              {l.flag ? `${l.flag} ` : ''}
              {l.label}
            </button>
          );
        })}
      </div>
    );
  }

  // Dropdown select variant for multiple languages
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <span className="material-symbols-outlined absolute left-2 text-[16px] text-[#93ccff] pointer-events-none">
        language
      </span>
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        className="pl-7 pr-4 py-1 rounded-lg bg-[#222a3d]/90 border border-[#3f4850]/60 text-[#dae2fd] text-xs font-code font-semibold outline-none hover:border-[#93ccff]/50 cursor-pointer appearance-none"
        title="Pilih bahasa / Select language"
      >
        {supportedLanguages.map((l) => (
          <option key={l.code} value={l.code} className="bg-[#131b2e] text-[#dae2fd]">
            {l.label}
          </option>
        ))}
      </select>
    </div>
  );
};

