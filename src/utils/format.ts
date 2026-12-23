import { format, formatDistanceToNow, parseISO, isValid } from 'date-fns';

export function formatShortDate(dateStr: string): string {
  const d = parseISO(dateStr);
  if (!isValid(d)) return dateStr;
  return format(d, 'dd MMM yyyy');
}

export function formatRelativeTime(isoStr: string): string {
  const d = parseISO(isoStr);
  if (!isValid(d)) return isoStr;
  return formatDistanceToNow(d, { addSuffix: true });
}

export function formatGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function todayIsoDate(): string {
  return format(new Date(), 'yyyy-MM-dd');
}
