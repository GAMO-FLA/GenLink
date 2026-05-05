import { Switch } from "@/components/ui/switch";
import { useNotifications } from '@/contexts/NotificationContext';
import { NotificationPreferences } from '@/types/notification';
import { toast } from 'sonner';
import { useI18n } from '@/contexts/I18nContext';

export const NotificationSettings = () => {
  const { t } = useI18n();
  const { preferences: contextPreferences, updatePreferences } = useNotifications();

  const preferences = contextPreferences || {
    emailNotifications: true,
    pushNotifications: true,
    marketingEmails: false,
    teamInvites: true,
    challengeUpdates: true
  };

  const handlePreferenceChange = async (key: keyof NotificationPreferences, value: boolean) => {
    const newPreferences = { ...preferences, [key]: value };
    try {
      await updatePreferences(newPreferences);
      toast.success(t('common.partner.preferencesUpdated', 'Preferences updated'));
    } catch (error) {
      console.error('Failed to update preferences:', error);
      toast.error(t('common.partner.preferencesUpdateFailed', 'Failed to update preferences'));
    }
  };

  const settings: { key: keyof NotificationPreferences; titleKey: string; descKey: string }[] = [
    { key: 'pushNotifications', titleKey: 'common.settings.pushNotifications', descKey: 'common.settings.pushNotificationsDesc' },
    { key: 'challengeUpdates', titleKey: 'common.partner.submissionsUpdatesTitle', descKey: 'common.partner.submissionsUpdatesDesc' },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-4 sm:p-6">
      <h3 className="text-lg font-semibold mb-6 text-slate-900 dark:text-white">{t('common.partner.notificationPreferencesTitle', 'Notification Preferences')}</h3>
      <div className="space-y-6">
          {settings.map((setting) => (
            <div key={String(setting.key)} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900 dark:text-white">{t(setting.titleKey)}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{t(setting.descKey)}</p>
              </div>
              <Switch 
                  checked={preferences[setting.key]} 
                  onCheckedChange={(checked) => handlePreferenceChange(setting.key, checked)}
              />
            </div>
          ))}
      </div>
    </div>
  );
};
