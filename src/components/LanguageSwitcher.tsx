import React from 'react';
import { Globe, Check, MapPin } from 'lucide-react';
import { useI18n } from '@/contexts/I18nContext';
import { SUPPORTED_LANGUAGES, getCountryDisplayName, getCountryFlag } from '@/lib/i18n/config';
import type { SupportedLanguage } from '@/lib/i18n/config';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface LanguageSwitcherProps {
  showLocation?: boolean;
  compact?: boolean;
  inline?: boolean;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  showLocation = false,
  compact = false,
  inline = false,
}) => {
  const { language, countryCode, detectionSource, setLanguage, t } = useI18n();

  const currentLang = SUPPORTED_LANGUAGES[language];
  const countryName = getCountryDisplayName(countryCode);
  const countryFlag = getCountryFlag(countryCode);

  const languages = Object.values(SUPPORTED_LANGUAGES);

  const dropdownContent = (
    <DropdownMenuContent
      align="end"
      className="w-64 p-2 bg-card/95 backdrop-blur-xl border border-border shadow-modern"
    >
      {showLocation && countryName && (
        <>
          <div className="px-3 py-2.5 flex items-center gap-2.5 text-sm">
            <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <div className="flex flex-col min-w-0">
              <span className="text-xs text-muted-foreground">
                {t('common.footer.detectedLocation', 'Detected Location')}
              </span>
              <span className="text-foreground font-medium truncate">
                {countryFlag && <span className="mr-1.5">{countryFlag}</span>}
                {countryName}
              </span>
            </div>
            {detectionSource !== 'user-preference' && (
              <span className="ml-auto text-[10px] text-muted-foreground/60 bg-muted/50 px-1.5 py-0.5 rounded-full shrink-0">
                {t('common.footer.autoDetected', 'Auto')}
              </span>
            )}
          </div>
          <DropdownMenuSeparator className="my-1" />
        </>
      )}

      <div className="px-3 py-1.5">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {t('common.footer.language', 'Language')}
        </span>
      </div>

      {languages.map((lang) => {
        const isActive = language === lang.code;
        return (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => setLanguage(lang.code as SupportedLanguage)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer transition-all duration-200 ${
              isActive
                ? 'bg-accent/10 text-accent font-medium'
                : 'text-muted-foreground hover:text-foreground hover:bg-accent/5'
            }`}
          >
            <span className="text-base leading-none">{lang.flag}</span>
            <div className="flex flex-col">
              <span className="text-sm font-medium">{lang.nativeLabel}</span>
              <span className="text-xs text-muted-foreground">{lang.label}</span>
            </div>
            {isActive && (
              <Check className="ml-auto h-3.5 w-3.5 text-accent" />
            )}
          </DropdownMenuItem>
        );
      })}
    </DropdownMenuContent>
  );

  if (inline) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="inline-flex items-center gap-2 px-3 py-2 text-[13px] text-muted-foreground
              hover:text-foreground rounded-lg hover:bg-muted/50 transition-all duration-200
              cursor-pointer outline-none"
          >
            <Globe className="h-3.5 w-3.5 shrink-0 opacity-70" />
            <span>{currentLang.flag} {currentLang.nativeLabel}</span>
          </button>
        </DropdownMenuTrigger>
        {dropdownContent}
      </DropdownMenu>
    );
  }

  if (compact) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-9 w-9 p-0 rounded-lg border border-border hover:bg-accent/5 transition-all duration-200"
          >
            <Globe className="h-4 w-4" />
            <span className="sr-only">{t('common.footer.changeLanguage', 'Change Language')}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-52 p-2 bg-card/95 backdrop-blur-xl border border-border shadow-modern"
        >
          {languages.map((lang) => {
            const isActive = language === lang.code;
            return (
              <DropdownMenuItem
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className={`flex items-center gap-3 px-3 py-2 rounded-md cursor-pointer transition-all duration-200 ${
                  isActive
                    ? 'bg-accent/10 text-accent font-medium'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent/5'
                }`}
              >
                <span className="text-base leading-none">{lang.flag}</span>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{lang.nativeLabel}</span>
                  <span className="text-xs text-muted-foreground">{lang.label}</span>
                </div>
                {isActive && (
                  <Check className="ml-auto h-3.5 w-3.5 text-accent" />
                )}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-auto px-3 py-2 rounded-lg border border-border hover:bg-accent/5
            transition-all duration-200 gap-2 text-muted-foreground hover:text-foreground"
        >
          <Globe className="h-4 w-4 shrink-0" />
          <span className="text-sm">
            {currentLang.flag} {currentLang.nativeLabel}
          </span>
        </Button>
      </DropdownMenuTrigger>
      {dropdownContent}
    </DropdownMenu>
  );
};

export default LanguageSwitcher;
