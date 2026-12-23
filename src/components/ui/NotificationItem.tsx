import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  GitCompareArrows,
  Inbox,
  PackageCheck,
  XCircle,
} from 'lucide-react';
import { AppNotification } from '../../types';
import { formatRelativeTime } from '../../utils/format';

interface NotificationItemProps {
  notification: AppNotification;
  onMarkRead: (id: string) => void;
}

const ICON_MAP = {
  match: { Icon: GitCompareArrows, color: 'text-[#2457A7] bg-[#EDF2FA]' },
  claim_received: { Icon: Inbox, color: 'text-[#8F5F1A] bg-[#F9F2E6]' },
  claim_approved: { Icon: CheckCircle2, color: 'text-[#1F6F57] bg-[#E9F4F0]' },
  claim_rejected: { Icon: XCircle, color: 'text-[#A93932] bg-[#FBECEB]' },
  item_returned: { Icon: PackageCheck, color: 'text-[#1F6F57] bg-[#E9F4F0]' },
  report_expired: { Icon: AlertTriangle, color: 'text-[#8F5F1A] bg-[#F9F2E6]' },
};

export function NotificationItem({ notification, onMarkRead }: NotificationItemProps) {
  const { Icon, color } = ICON_MAP[notification.type];

  return (
    <div
      className={`flex flex-col gap-3 p-4 transition-colors sm:flex-row sm:items-start ${
        notification.read ? 'bg-white' : 'bg-[#F3F7FC]'
      }`}
    >
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${color}`}>
        <Icon className="h-4 w-4" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#17212B]">
            {!notification.read && (
              <span className="sr-only">Unread notification: </span>
            )}
            {notification.title}
          </h3>
          <span className="text-xs text-[#66717D] tabular-nums">
            {formatRelativeTime(notification.createdAt)}
          </span>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-[#66717D]">{notification.message}</p>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium">
          <Link
            to={notification.linkTo}
            onClick={() => onMarkRead(notification.id)}
            className="text-[#2457A7] hover:text-[#1B4383] underline-offset-2 hover:underline"
          >
            Open related page
          </Link>
          {!notification.read && (
            <button
              type="button"
              onClick={() => onMarkRead(notification.id)}
              className="text-[#525E69] hover:text-[#17212B]"
            >
              Mark as read
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
