import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Mail, Plus, X, UserPlus, Copy, Check, Loader2, Trash2 } from 'lucide-react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { useI18n } from '@/contexts/I18nContext';
import { toast } from 'sonner';
import { copyToClipboard } from '@/lib/utils';

interface Invitation {
  userId: string;
  email: string;
  userName?: string;
  status: 'pending' | 'accepted' | 'declined';
  invitedAt: string | null;
}

interface InvitationManagerProps {
  challengeId: string;
  visibility: string;
}

export default function InvitationManager({ challengeId, visibility }: InvitationManagerProps) {
  const { t } = useI18n();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [bulkEmails, setBulkEmails] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [showBulkInput, setShowBulkInput] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const functions = getFunctions(undefined, 'africa-south1');
  const challengesFn = httpsCallable(functions, 'challenges');

  const challengeUrl = `${window.location.origin}/challenge/${challengeId}`;

  useEffect(() => {
    fetchInvitations();
  }, [challengeId]);

  const fetchInvitations = async () => {
    try {
      setIsLoading(true);
      const result = await challengesFn({
        action: 'listInvitations',
        challengeId,
      });
      const data = result.data as { invitations: Invitation[] };
      setInvitations(data.invitations || []);
    } catch (error) {
      console.error('Error fetching invitations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInvite = async () => {
    if (!email.trim()) return;
    
    setIsInviting(true);
    try {
      const result = await challengesFn({
        action: 'invite',
        challengeId,
        email: email.trim(),
      });
      const data = result.data as { success: boolean; userName?: string };
      if (data.success) {
        toast.success(t('common.partner.invitationSent', 'Invitation sent successfully'));
        setEmail('');
        fetchInvitations();
      }
    } catch (error: any) {
      const message = error?.message || error?.details?.message || 'Failed to send invitation';
      toast.error(message);
    } finally {
      setIsInviting(false);
    }
  };

  const handleBulkInvite = async () => {
    const emails = bulkEmails
      .split(/[\n,;]+/)
      .map(e => e.trim())
      .filter(e => e.length > 0);

    if (emails.length === 0) return;

    setIsInviting(true);
    try {
      const result = await challengesFn({
        action: 'bulkInvite',
        challengeId,
        emails,
      });
      const data = result.data as { invited: any[]; failed: any[]; total: number };
      const successCount = data.invited?.length || 0;
      const failCount = data.failed?.length || 0;
      
      if (successCount > 0) {
        toast.success(t('common.partner.bulkInviteSuccess', `${successCount} invitation(s) sent successfully`));
      }
      if (failCount > 0) {
        toast.error(t('common.partner.bulkInviteFailed', `${failCount} invitation(s) failed`));
      }
      setBulkEmails('');
      setShowBulkInput(false);
      fetchInvitations();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to send invitations');
    } finally {
      setIsInviting(false);
    }
  };

  const handleRevoke = async (userId: string) => {
    try {
      await challengesFn({
        action: 'revokeInvitation',
        challengeId,
        invitedUserId: userId,
      });
      toast.success(t('common.partner.invitationRevoked', 'Invitation revoked'));
      fetchInvitations();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to revoke invitation');
    }
  };

  const handleCopyLink = () => {
    copyToClipboard(challengeUrl);
    setLinkCopied(true);
    toast.success(t('common.partner.linkCopied', 'Challenge link copied to clipboard'));
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'accepted':
        return <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300">{t('common.partner.statusAccepted', 'Accepted')}</Badge>;
      case 'declined':
        return <Badge className="bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300">{t('common.partner.statusDeclined', 'Declined')}</Badge>;
      default:
        return <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">{t('common.partner.statusPending', 'Pending')}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Share Link Section (for unlisted and private) */}
      {(visibility === 'unlisted' || visibility === 'private') && (
        <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            {t('common.partner.directLink', 'Direct Link')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            {visibility === 'unlisted'
              ? t('common.partner.unlistedLinkHelp', 'Share this link with anyone you want to access this challenge. It will not appear in public listings.')
              : t('common.partner.privateLinkHelp', 'This link only works for invited users. Share it after sending invitations.')}
          </p>
          <div className="flex gap-2">
            <Input
              value={challengeUrl}
              readOnly
              className="bg-white dark:bg-slate-900 text-sm"
            />
            <Button variant="outline" size="sm" onClick={handleCopyLink} className="shrink-0">
              {linkCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      )}

      {/* Invitation Form (for private challenges) */}
      {visibility === 'private' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              {t('common.partner.inviteParticipants', 'Invite Participants')}
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowBulkInput(!showBulkInput)}
              className="text-slate-600 dark:text-slate-400"
            >
              {showBulkInput
                ? t('common.partner.singleInvite', 'Single Invite')
                : t('common.partner.bulkInvite', 'Bulk Invite')}
            </Button>
          </div>

          {showBulkInput ? (
            <div className="space-y-3">
              <textarea
                className="w-full min-h-[100px] rounded-md border border-slate-200 dark:border-slate-700 p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm placeholder-slate-400"
                placeholder={t('common.partner.bulkEmailsPlaceholder', 'Enter email addresses separated by commas or new lines...')}
                value={bulkEmails}
                onChange={(e) => setBulkEmails(e.target.value)}
              />
              <Button
                onClick={handleBulkInvite}
                disabled={isInviting || !bulkEmails.trim()}
                className="bg-slate-900 dark:bg-slate-100 text-slate-100 dark:text-slate-900"
              >
                {isInviting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {t('common.partner.sending', 'Sending...')}
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4 mr-2" />
                    {t('common.partner.sendInvitations', 'Send Invitations')}
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('common.partner.enterEmail', 'Enter email address')}
                className="bg-white dark:bg-slate-800"
                onKeyDown={(e) => e.key === 'Enter' && handleInvite()}
              />
              <Button
                onClick={handleInvite}
                disabled={isInviting || !email.trim()}
                className="bg-slate-900 dark:bg-slate-100 text-slate-100 dark:text-slate-900 shrink-0"
              >
                {isInviting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-1" />
                    {t('common.partner.invite', 'Invite')}
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Invitations List */}
      {visibility === 'private' && (
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            {t('common.partner.invitationsList', 'Invitations')} ({invitations.length})
          </h3>

          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          ) : invitations.length === 0 ? (
            <div className="text-center py-8 border border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
              <Mail className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t('common.partner.noInvitations', 'No invitations sent yet. Invite participants using the form above.')}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {invitations.map((inv) => (
                <div
                  key={inv.userId}
                  className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                      <Mail className="h-4 w-4 text-slate-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {inv.userName || inv.email}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{inv.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {statusBadge(inv.status)}
                    {inv.status === 'pending' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRevoke(inv.userId)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 h-8 w-8 p-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
