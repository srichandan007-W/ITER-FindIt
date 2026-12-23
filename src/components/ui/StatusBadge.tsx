import {
  AlertCircle,
  CheckCircle2,
  Clock,
  EyeOff,
  Search,
  XCircle,
  Archive,
} from 'lucide-react';
import { ClaimStatus, ItemStatus, ItemType } from '../../types';

interface StatusBadgeProps {
  kind: ItemType | ItemStatus | ClaimStatus;
  size?: 'sm' | 'md';
}

const CONFIG: Record<
  ItemType | ItemStatus | ClaimStatus,
  { label: string; colorClass: string; bgClass: string; Icon: typeof AlertCircle }
> = {
  lost: {
    label: 'Lost',
    colorClass: 'text-[#A93932]',
    bgClass: 'bg-[#FBECEB]',
    Icon: Search,
  },
  found: {
    label: 'Found',
    colorClass: 'text-[#1F6F57]',
    bgClass: 'bg-[#E9F4F0]',
    Icon: CheckCircle2,
  },
  active: {
    label: 'Active',
    colorClass: 'text-[#2457A7]',
    bgClass: 'bg-[#EDF2FA]',
    Icon: Clock,
  },
  returned: {
    label: 'Returned',
    colorClass: 'text-[#1F6F57]',
    bgClass: 'bg-[#E9F4F0]',
    Icon: CheckCircle2,
  },
  closed: {
    label: 'Closed',
    colorClass: 'text-[#525E69]',
    bgClass: 'bg-[#EFF2F4]',
    Icon: Archive,
  },
  expired: {
    label: 'Expired',
    colorClass: 'text-[#8F5F1A]',
    bgClass: 'bg-[#F9F2E6]',
    Icon: AlertCircle,
  },
  hidden: {
    label: 'Hidden',
    colorClass: 'text-[#525E69]',
    bgClass: 'bg-[#EFF2F4]',
    Icon: EyeOff,
  },
  pending: {
    label: 'Pending Review',
    colorClass: 'text-[#8F5F1A]',
    bgClass: 'bg-[#F9F2E6]',
    Icon: Clock,
  },
  approved: {
    label: 'Approved',
    colorClass: 'text-[#1F6F57]',
    bgClass: 'bg-[#E9F4F0]',
    Icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    colorClass: 'text-[#A93932]',
    bgClass: 'bg-[#FBECEB]',
    Icon: XCircle,
  },
  cancelled: {
    label: 'Cancelled',
    colorClass: 'text-[#525E69]',
    bgClass: 'bg-[#EFF2F4]',
    Icon: XCircle,
  },
};

export function StatusBadge({ kind, size = 'sm' }: StatusBadgeProps) {
  const { label, colorClass, bgClass, Icon } = CONFIG[kind];
  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-[13px]';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded font-medium whitespace-nowrap shrink-0 ${padding} ${colorClass} ${bgClass}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
