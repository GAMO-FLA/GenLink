import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { PillButton } from '@/components/site';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useI18n } from '@/contexts/I18nContext';
import { useCookieConsent } from './consent';
import { itemsByCategory } from './inventory';

interface CookiePreferencesProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CategoryRow = ({
  id,
  title,
  description,
  checked,
  disabled,
  onChange,
  category,
}: {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (value: boolean) => void;
  category: 'necessary' | 'preferences' | 'analytics';
}) => {
  const { t } = useI18n();
  const items = itemsByCategory(category);

  return (
    <div className="py-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <label htmlFor={id} className="text-base font-medium text-site-ink">
            {title}
          </label>
          <p id={`${id}-desc`} className="mt-1 text-sm leading-5 text-site-body text-pretty">
            {description}
          </p>
        </div>
        <Switch
          id={id}
          checked={checked}
          disabled={disabled}
          onCheckedChange={onChange}
          aria-describedby={`${id}-desc`}
          className="mt-0.5 data-[state=checked]:bg-site-ink data-[state=unchecked]:bg-site-body/70"
        />
      </div>

      <Collapsible className="mt-1">
        <CollapsibleTrigger className="group -mb-2 inline-flex min-h-10 items-center gap-1 rounded-field text-sm font-medium text-site-body transition-colors duration-150 hover:text-site-ink">
          {t('common.cookies.showDetails', 'Show details')}
          <ChevronDown
            className="h-4 w-4 transition-transform duration-150 group-data-[state=open]:rotate-180"
            aria-hidden="true"
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ul className="mt-3 space-y-2">
            {items.map((item) => (
              <li key={item.id} className="rounded-field bg-site-sunken p-3 text-xs leading-5">
                <code className="break-all font-mono text-site-ink">{item.name}</code>
                <p className="mt-1 text-site-body">{t(`common.cookies.items.${item.id}.purpose`, item.purpose)}</p>
                <p className="mt-0.5 text-site-body">
                  {item.provider} · {item.type} · {item.duration}
                </p>
              </li>
            ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};

export const CookiePreferences = ({ open, onOpenChange }: CookiePreferencesProps) => {
  const { t } = useI18n();
  const { consent, save, acceptAll, rejectNonEssential } = useCookieConsent();
  const [preferences, setPreferences] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  // Start from the saved choice each time the dialog opens; otherwise everything is off.
  useEffect(() => {
    if (open) {
      setPreferences(consent?.choices.preferences ?? false);
      setAnalytics(consent?.choices.analytics ?? false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = () => onOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* `site` on the content: the dialog is portalled to <body>, which only carries the theme on public pages.
          z-[120]: the fixed site header is z-[100] and would otherwise cover the title and close button on phones.
          The last-child rules give the built-in close button a 40px target. */}
      <DialogContent className="site z-[120] max-h-[90vh] [&>button:last-child]:right-3 [&>button:last-child]:top-3 [&>button:last-child]:flex [&>button:last-child]:h-10 [&>button:last-child]:w-10 [&>button:last-child]:items-center [&>button:last-child]:justify-center [&>button:last-child]:rounded-full w-[calc(100%-2rem)] gap-0 overflow-y-auto rounded-card border border-site-hairline bg-site-card p-6 text-site-ink shadow-site-lg sm:max-w-xl sm:rounded-card sm:p-8">
        <DialogHeader className="space-y-2 pr-6 text-left">
          <DialogTitle className="site-h4">{t('common.cookies.prefsTitle', 'Cookie preferences')}</DialogTitle>
          <DialogDescription className="text-sm leading-5 text-site-body text-pretty">
            {t(
              'common.cookies.prefsDescription',
              'Choose which optional storage GenLink may use on this device. You can change this at any time.'
            )}{' '}
            <Link to="/cookies" onClick={close} className="site-link">
              {t('common.cookies.policyLink', 'Cookie Policy')}
            </Link>
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 divide-y divide-site-hairline border-y border-site-hairline">
          <CategoryRow
            id="cookie-necessary"
            category="necessary"
            title={t('common.cookies.necessaryTitle', 'Strictly necessary')}
            description={t(
              'common.cookies.necessaryDesc',
              'Required to sign in, keep your session secure and remember this choice. Always on.'
            )}
            checked
            disabled
          />
          <CategoryRow
            id="cookie-preferences"
            category="preferences"
            title={t('common.cookies.preferencesTitle', 'Preferences')}
            description={t(
              'common.cookies.preferencesDesc',
              'Remembers your theme, language and visual settings between visits.'
            )}
            checked={preferences}
            onChange={setPreferences}
          />
          <CategoryRow
            id="cookie-analytics"
            category="analytics"
            title={t('common.cookies.analyticsTitle', 'Analytics')}
            description={t(
              'common.cookies.analyticsDesc',
              'Helps us understand how GenLink is used so we can improve it, using Google Analytics via Firebase.'
            )}
            checked={analytics}
            onChange={setAnalytics}
          />
        </div>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
          <PillButton
            variant="outline"
            onClick={() => {
              rejectNonEssential();
              close();
            }}
          >
            {t('common.site.cookies.reject', 'Reject optional')}
          </PillButton>
          <PillButton
            variant="outline"
            onClick={() => {
              acceptAll();
              close();
            }}
          >
            {t('common.cookies.acceptAll', 'Accept all')}
          </PillButton>
          <PillButton
            onClick={() => {
              save({ preferences, analytics });
              close();
            }}
          >
            {t('common.cookies.savePreferences', 'Save preferences')}
          </PillButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CookiePreferences;
