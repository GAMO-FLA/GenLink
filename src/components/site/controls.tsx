import { Link } from 'react-router-dom';
import { Check, Globe, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/contexts/ThemeContext';
import { useI18n } from '@/contexts/I18nContext';
import type { SupportedLanguage } from '@/lib/i18n/config';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

/** GenLink mark and name, linking home. */
export function SiteLogo({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <Link to="/" className={cn('inline-flex min-h-10 items-center gap-2.5 rounded-field', className)} aria-label={t('common.site.nav.homeLabel', 'GenLink home')}>
      <img src="/logo1.png" alt="" width={32} height={32} className="h-8 w-auto dark:brightness-[1.9] dark:saturate-[0.85]" />
      <span className="text-[22px] font-semibold leading-none tracking-[-0.03em] text-site-ink">GenLink</span>
    </Link>
  );
}

const iconButton =
  'inline-flex size-10 shrink-0 items-center justify-center rounded-full text-site-ink transition-colors duration-150 hover:bg-site-ink/[0.06] [&_svg]:size-[18px]';

/** Switches between light and dark. */
export function SiteThemeToggle({ className }: { className?: string }) {
  const { actualTheme, setTheme } = useTheme();
  const { t } = useI18n();
  const dark = actualTheme === 'dark';
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      aria-label={dark ? t('common.site.controls.useLight', 'Switch to light theme') : t('common.site.controls.useDark', 'Switch to dark theme')}
      className={cn(iconButton, className)}
    >
      {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </button>
  );
}

/** Language menu showing each language in its own name. */
export function SiteLanguageMenu({ className, align = 'start', compact = false }: { className?: string; align?: 'start' | 'end'; /** Short code (EN) instead of the full name. */ compact?: boolean }) {
  const { language, setLanguage, supportedLanguages, t } = useI18n();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t('common.site.controls.language', 'Language')}
        className={cn(
          'inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm text-site-ink transition-colors duration-150 hover:bg-site-ink/[0.06] [&_svg]:size-[18px]',
          className,
        )}
      >
        <Globe aria-hidden="true" />
        {compact ? <span className="uppercase">{language}</span> : supportedLanguages[language]?.nativeLabel}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="min-w-44 rounded-field border-site-hairline bg-site-card p-1.5 text-site-ink">
        {(Object.keys(supportedLanguages) as SupportedLanguage[]).map((code) => (
          <DropdownMenuItem
            key={code}
            lang={supportedLanguages[code].htmlLang}
            onSelect={() => setLanguage(code)}
            className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm text-site-ink focus:bg-site-ink/[0.06] focus:text-site-ink"
          >
            {supportedLanguages[code].nativeLabel}
            {code === language && <Check className="size-4" aria-hidden="true" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
