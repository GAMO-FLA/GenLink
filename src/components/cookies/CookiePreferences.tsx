import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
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
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <label htmlFor={id} className="text-sm font-semibold text-foreground">
            {title}
          </label>
          <p id={`${id}-desc`} className="mt-1 text-sm text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>
        <Switch
          id={id}
          checked={checked}
          disabled={disabled}
          onCheckedChange={onChange}
          aria-describedby={`${id}-desc`}
        />
      </div>

      <Collapsible className="mt-3">
        <CollapsibleTrigger className="group inline-flex items-center gap-1 rounded text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {t('common.cookies.showDetails', 'Show details')}
          <ChevronDown className="h-3.5 w-3.5 transition-transform group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ul className="mt-2 space-y-2">
            {items.map((item) => (
              <li key={item.id} className="rounded-md bg-muted/50 p-2.5 text-xs">
                <code className="break-all font-mono text-foreground">{item.name}</code>
                <p className="mt-1 text-muted-foreground">
                  {t(`common.cookies.items.${item.id}.purpose`, item.purpose)}
                </p>
                <p className="mt-0.5 text-muted-foreground">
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl bg-card border-border">
        <DialogHeader>
          <DialogTitle>{t('common.cookies.prefsTitle', 'Cookie preferences')}</DialogTitle>
          <DialogDescription>
            {t(
              'common.cookies.prefsDescription',
              'Choose which optional storage GenLink may use on this device. You can change this at any time.'
            )}{' '}
            <Link to="/cookies" onClick={close} className="underline underline-offset-2 hover:text-foreground">
              {t('common.cookies.policyLink', 'Cookie Policy')}
            </Link>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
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

        <DialogFooter className="gap-2 sm:gap-2 sm:space-x-0 flex-col sm:flex-row">
          <Button
            variant="outline"
            onClick={() => {
              rejectNonEssential();
              close();
            }}
          >
            {t('common.cookies.rejectNonEssential', 'Reject non-essential')}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              acceptAll();
              close();
            }}
          >
            {t('common.cookies.acceptAll', 'Accept all')}
          </Button>
          <Button
            onClick={() => {
              save({ preferences, analytics });
              close();
            }}
          >
            {t('common.cookies.savePreferences', 'Save preferences')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CookiePreferences;
