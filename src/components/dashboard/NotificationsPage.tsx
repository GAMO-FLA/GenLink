import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Check, 
  Trash2, 
  Filter, 
  MoreVertical,
  Loader2,
  AlertTriangle,
  XCircle,
  UserPlus,
  Award,
  RefreshCw,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import { useNotifications } from '@/contexts/NotificationContext';
import { Notification, NotificationType } from '@/types/notification';
import { useI18n } from '@/contexts/I18nContext';const getNotificationIcon = (type: NotificationType) => {
  switch (type) {
    case 'success': return Check;
    case 'warning': return AlertTriangle;
    case 'error': return XCircle;
    case 'invite': return UserPlus;
    case 'achievement': return Award;
    case 'update': return RefreshCw;
    case 'info':
    default: return Info;
  }
};

const getNotificationStyles = (type: NotificationType) => {
  switch (type) {
    case 'success':
      return {
        color: 'text-emerald-600',
        bg: 'bg-emerald-50 dark:bg-emerald-900/20',
        border: 'border-emerald-200 dark:border-emerald-800'
      };
    case 'warning':
      return {
        color: 'text-amber-600',
        bg: 'bg-amber-50 dark:bg-amber-900/20',
        border: 'border-amber-200 dark:border-amber-800'
      };
    case 'error':
      return {
        color: 'text-red-600',
        bg: 'bg-red-50 dark:bg-red-900/20',
        border: 'border-red-200 dark:border-red-800'
      };
    case 'invite':
      return {
        color: 'text-purple-600',
        bg: 'bg-purple-50 dark:bg-purple-900/20',
        border: 'border-purple-200 dark:border-purple-800'
      };
    case 'achievement':
      return {
        color: 'text-yellow-600',
        bg: 'bg-yellow-50 dark:bg-yellow-900/20',
        border: 'border-yellow-200 dark:border-yellow-800'
      };
    case 'update':
      return {
        color: 'text-blue-600',
        bg: 'bg-blue-50 dark:bg-blue-900/20',
        border: 'border-blue-200 dark:border-blue-800'
      };
    case 'info':
    default:
      return {
        color: 'text-sky-600',
        bg: 'bg-sky-50 dark:bg-sky-900/20',
        border: 'border-sky-200 dark:border-sky-800'
      };
  }
};

const NotificationsPage = () => {
  const { t } = useI18n();
  const { notifications, loading, refreshNotifications, markAsRead, markAllAsRead, removeNotification } = useNotifications();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    refreshNotifications();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      await markAsRead(id);
      toast.success(t('common.dashboard.notificationsPage.toastMarkedAsRead', 'Marked as read'));
    } catch (error) {
      toast.error(t('common.dashboard.notificationsPage.toastFailedToUpdateNotification', 'Failed to update notification'));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await removeNotification(id);
      toast.success(t('common.dashboard.notificationsPage.toastNotificationDeleted', 'Notification deleted'));
    } catch (error) {
      toast.error(t('common.dashboard.notificationsPage.toastFailedToDeleteNotification', 'Failed to delete notification'));
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead();
      toast.success(t('common.dashboard.notificationsPage.toastAllMarkedAsRead', 'All notifications marked as read'));
    } catch (error) {
      toast.error(t('common.dashboard.notificationsPage.toastFailedToUpdateNotifications', 'Failed to update notifications'));
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.read;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('common.dashboard.notificationsPage.title', 'Notifications')}</h1>
          <p className="text-muted-foreground">
            {t('common.dashboard.notificationsPage.manageSubtitle', 'Manage your notifications')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" onClick={handleMarkAllRead}>
              <Check className="mr-2 h-4 w-4" />
              {t('common.dashboard.notificationsPage.markAllRead', 'Mark all read')}
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="space-y-1">
            <CardTitle>{t('common.dashboard.notificationsPage.yourNotifications', 'Your Notifications')}</CardTitle>
            <CardDescription>
              {t('common.dashboard.notificationsPage.unreadCount', 'You have {{count}} unread notifications').replace('{{count}}', String(unreadCount))}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={filter === 'all' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setFilter('all')}
            >
              {t('common.dashboard.notificationsPage.filterAll', 'All')}
            </Button>
            <Button
              variant={filter === 'unread' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setFilter('unread')}
            >
              {t('common.dashboard.notificationsPage.filterUnread', 'Unread')}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin mb-2" />
              <p>{t('common.dashboard.notificationsPage.loading', 'Loading notifications...')}</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Bell className="h-12 w-12 mb-4 opacity-20" />
              <p className="text-lg font-medium">{t('common.dashboard.notificationsPage.noNotificationsFound', 'No notifications found')}</p>
              <p className="text-sm">{t('common.dashboard.notificationsPage.noNotificationsHint', "We'll notify you when something important happens.")}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredNotifications.map((notification) => {
                const Icon = getNotificationIcon(notification.type);
                const styles = getNotificationStyles(notification.type);

                return (
                  <div
                    key={notification.id}
                    className={cn(
                      "flex items-start gap-4 p-4 rounded-lg border transition-colors",
                      notification.read ? "bg-card" : "bg-accent/5 border-accent/20"
                    )}
                  >
                    <div className={cn(
                      "p-2 rounded-lg flex-shrink-0 border",
                      styles.bg,
                      styles.border
                    )}>
                      <Icon className={cn("h-5 w-5", styles.color)} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className={cn(
                          "font-semibold text-sm",
                          !notification.read && "text-foreground"
                        )}>
                          {notification.title}
                        </h4>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {notification.message}
                      </p>
                      {notification.link && (
                        <a 
                          href={notification.link}
                          className="text-xs hover:underline mt-2 inline-block font-medium"
                        >
                          {t('common.dashboard.notificationsPage.viewDetails', 'View Details')}
                        </a>
                      )}
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {!notification.read && (
                          <DropdownMenuItem onClick={() => handleMarkAsRead(notification.id)}>
                            <Check className="mr-2 h-4 w-4" />
                            {t('common.dashboard.notificationsPage.markAsRead', 'Mark as read')}
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem 
                          onClick={() => handleDelete(notification.id)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          {t('common.dashboard.notificationsPage.delete', 'Delete')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default NotificationsPage;
