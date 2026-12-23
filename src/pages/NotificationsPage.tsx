import { useMemo, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { NotificationType } from '../types';
import { PageHeader } from '../components/ui/PageHeader';
import { NotificationItem } from '../components/ui/NotificationItem';
import { EmptyState } from '../components/ui/EmptyState';

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppData();
  const { user } = useAuth();
  const [filter, setFilter] = useState<'all' | 'unread' | NotificationType>('all');

  const scoped = useMemo(() => {
    const mine = notifications.filter(
      (n) => !user || n.userId === user.id || n.userId === 'all'
    );
    return mine.filter((n) => {
      if (filter === 'all') return true;
      if (filter === 'unread') return !n.read;
      return n.type === filter;
    });
  }, [notifications, user, filter]);

  const unreadCount = notifications.filter(
    (n) => !n.read && (!user || n.userId === user.id || n.userId === 'all')
  ).length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <PageHeader
        eyebrow="Updates · Demo Feed"
        title="Notifications"
        description="Alerts for potential matches, submitted claims, verification outcomes, and expired listings."
        action={
          unreadCount > 0 && user ? (
            <button
              type="button"
              onClick={() => {
                markAllNotificationsRead(user.id);
                toast.success('All notifications marked read.');
              }}
              className="btn-secondary"
            >
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              <span>Mark all read</span>
            </button>
          ) : null
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {(
          [
            { key: 'all', label: 'All' },
            { key: 'unread', label: `Unread (${unreadCount})` },
            { key: 'match', label: 'Matches' },
            { key: 'claim_received', label: 'Claims' },
            { key: 'item_returned', label: 'Returns' },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              filter === item.key
                ? 'border-[#2457A7] bg-[#EDF2FA] text-[#2457A7]'
                : 'border-[#DCE2E6] bg-white text-[#525E69] hover:text-[#17212B]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {scoped.length > 0 ? (
        <div className="card-surface divide-y divide-[#EDF0F2] overflow-hidden">
          {scoped.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onMarkRead={markNotificationRead}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Bell}
          title="No notifications in this filter."
          description="You are all caught up on campus item updates."
        />
      )}
    </div>
  );
}
