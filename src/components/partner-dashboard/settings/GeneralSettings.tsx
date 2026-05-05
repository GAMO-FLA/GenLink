import { useState, useEffect } from 'react';
import { User as UserIcon, Palette, Key, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { User } from '@/types/user';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { updateUserPassword } from '@/services/authActions';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useI18n } from '@/contexts/I18nContext';

interface GeneralSettingsProps {
  user: User | null;
}

const RequirementItem = ({ met, text }: { met: boolean; text: string }) => (
  <li className="flex items-center space-x-2 text-xs">
    {met ? (
      <Check className="h-3 w-3 text-emerald-500" />
    ) : (
      <div className="h-3 w-3 rounded-full border border-slate-300 dark:border-slate-600" />
    )}
    <span className={met ? "text-emerald-600 dark:text-emerald-400" : "text-slate-500 dark:text-slate-400"}>
      {text}
    </span>
  </li>
);

export const GeneralSettings = ({ user }: GeneralSettingsProps) => {
  const { t } = useI18n();
  const { theme, setTheme, actualTheme } = useTheme();
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);

  // Profile state
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [isProfileChanged, setIsProfileChanged] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [passwordRequirements, setPasswordRequirements] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false
  });

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || '');
      setLastName(user.lastName || '');
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setIsProfileChanged(
        firstName !== (user.firstName || '') || 
        lastName !== (user.lastName || '')
      );
    }
  }, [firstName, lastName, user]);

  useEffect(() => {
    setPasswordRequirements({
      length: newPassword.length >= 8,
      uppercase: /[A-Z]/.test(newPassword),
      lowercase: /[a-z]/.test(newPassword),
      number: /\d/.test(newPassword),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(newPassword)
    });
  }, [newPassword]);

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
  };

  const handleProfileUpdate = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      toast.error(t('common.partner.toastFirstNameLastNameRequired', 'First name and last name are required'));
      return;
    }

    if (!user?.id) return;

    // Get organization ID from user object
    const orgId = (user as any).organization?.id;

    if (!orgId) {
        toast.error(t('common.partner.toastOrgIdNotFound', 'Organization ID not found'));
        return;
    }

    setLoading(true);
    try {
      const staffRef = doc(db, 'organizations', orgId, 'staff', user.id);
      await updateDoc(staffRef, {
        firstName,
        lastName
      });
      
      toast.success(t('common.partner.toastProfileUpdated', 'Profile updated successfully'));
      setIsProfileChanged(false);
      await refreshUser();
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast.error(t('common.partner.toastProfileUpdateFailed', 'Failed to update profile'));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
        toast.error(t('common.settings.fillAllPasswordFields', 'Please fill in all password fields'));
        return;
    }

    if (newPassword !== confirmPassword) {
        toast.error(t('common.partner.toastPasswordsDoNotMatch', 'New passwords do not match'));
        return;
    }

    if (!Object.values(passwordRequirements).every(Boolean)) {
        toast.error(t('common.settings.meetAllPasswordRequirements', 'Please meet all password requirements'));
        return;
    }

    setLoading(true);
    try {
        await updateUserPassword(currentPassword, newPassword);
        toast.success(t('common.partner.toastPasswordUpdated', 'Password updated successfully'));
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
    } catch (error: any) {
        console.error('Failed to update password:', error);
        toast.error(error.message || t('common.partner.toastPasswordUpdateFailed', 'Failed to update password'));
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
      <div className="space-y-4 sm:space-y-6">
        {/* Account Information */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-blue-500/10 rounded-xl">
              <UserIcon className="h-5 w-5 text-blue-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('common.settings.accountInformation', 'Account Information')}</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('common.settings.emailAddress', 'Email Address')}</label>
              <Input 
                value={user?.email || ''} 
                className="w-full bg-slate-50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-600"
                disabled
              />
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('common.settings.contactSupportToChangeEmail', 'Contact support to change your email')}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('common.settings.firstName', 'First Name')}</label>
                <Input 
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600"
                  placeholder={t('common.settings.enterFirstName', 'Enter your first name')}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('common.settings.lastName', 'Last Name')}</label>
                <Input 
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600"
                  placeholder={t('common.settings.enterLastName', 'Enter your last name')}
                />
              </div>
            </div>

            <div className="pt-2">
              <Button 
                onClick={handleProfileUpdate}
                disabled={loading || !isProfileChanged}
                className="w-full bg-slate-900 dark:bg-slate-100 text-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200"
              >
                {loading ? t('common.settings.updating', 'Updating...') : t('common.partner.updateProfile', 'Update Profile')}
              </Button>
            </div>
          </div>
        </div>

        {/* Appearance Settings */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-emerald-500/10 rounded-xl">
              <Palette className="h-5 w-5 text-emerald-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('common.partner.appearance', 'Appearance')}</h3>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{t('common.settings.theme', 'Theme')}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{t('common.settings.choosePreferredTheme', 'Choose your preferred theme')}</p>
                </div>
                <Badge variant="outline" className="border-emerald-200 text-emerald-700 bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:bg-emerald-900/20">
                  {theme === 'system' ? t('common.settings.system', 'System') : theme === 'dark' ? t('common.settings.dark', 'Dark') : t('common.settings.light', 'Light')}
                  {theme === 'system' && (
                    <span className="ml-1 text-xs opacity-75">
                      ({actualTheme === 'dark' ? t('common.settings.dark', 'Dark') : t('common.settings.light', 'Light')})
                    </span>
                  )}
                </Badge>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'light', labelKey: 'common.settings.light' as const },
                  { value: 'dark', labelKey: 'common.settings.dark' as const },
                  { value: 'system', labelKey: 'common.settings.system' as const }
                ].map((themeOption) => (
                  <button
                    key={themeOption.value}
                    onClick={() => handleThemeChange(themeOption.value as 'light' | 'dark' | 'system')}
                    className={`p-2 rounded-lg text-xs font-medium transition-colors duration-200 ${
                      theme === themeOption.value
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300' 
                        : 'bg-white dark:bg-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-500'
                    }`}
                  >
                    {t(themeOption.labelKey)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-amber-500/10 rounded-xl">
            <Key className="h-5 w-5 text-amber-600" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('common.settings.changePassword', 'Change Password')}</h3>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('common.settings.currentPassword', 'Current Password')}</label>
            <Input 
              type="password"
              className="w-full bg-slate-50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-600"
              placeholder={t('common.settings.enterCurrentPassword', 'Enter current password')}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('common.settings.newPassword', 'New Password')}</label>
            <Input 
              type="password"
              className="w-full bg-slate-50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-600"
              placeholder={t('common.settings.enterNewPassword', 'Enter new password')}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <div className="mt-3 space-y-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">{t('common.settings.passwordRequirements', 'Password requirements:')}</p>
                <ul className="space-y-1.5">
                    <RequirementItem met={passwordRequirements.length} text={t('common.settings.atLeast8Chars', 'At least 8 characters')} />
                    <RequirementItem met={passwordRequirements.uppercase} text={t('common.settings.oneUppercase', 'One uppercase letter')} />
                    <RequirementItem met={passwordRequirements.lowercase} text={t('common.settings.oneLowercase', 'One lowercase letter')} />
                    <RequirementItem met={passwordRequirements.number} text={t('common.settings.oneNumber', 'One number')} />
                    <RequirementItem met={passwordRequirements.special} text={t('common.settings.oneSpecialChar', 'One special character')} />
                </ul>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('common.settings.confirmNewPassword', 'Confirm New Password')}</label>
            <Input 
              type="password"
              className="w-full bg-slate-50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-600"
              placeholder={t('common.settings.confirmNewPasswordPlaceholder', 'Confirm new password')}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button 
              className="w-full bg-slate-900 dark:bg-slate-100 text-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200"
              onClick={handlePasswordChange}
              disabled={loading || !currentPassword || !newPassword || !confirmPassword || !Object.values(passwordRequirements).every(Boolean)}
            >
              {loading ? t('common.settings.updating', 'Updating...') : (
                <>
                  <Key className="h-4 w-4 mr-2" />
                  {t('common.settings.updatePassword', 'Update Password')}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
