import { CheckCircle2, Clock, Send, ShieldCheck, XCircle, PackageCheck } from 'lucide-react';
import { ClaimEvent } from '../../types';
import { formatShortDate } from '../../utils/format';

interface ClaimTimelineProps {
  events: ClaimEvent[];
}

const EVENT_ICON = {
  submitted: Send,
  pending: Clock,
  approved: ShieldCheck,
  rejected: XCircle,
  cancelled: XCircle,
  handover_scheduled: CheckCircle2,
  returned: PackageCheck,
};

const EVENT_COLOR = {
  submitted: 'text-[#2457A7] bg-[#EDF2FA] border-[#C5D5EE]',
  pending: 'text-[#8F5F1A] bg-[#F9F2E6] border-[#E7D3B0]',
  approved: 'text-[#1F6F57] bg-[#E9F4F0] border-[#B8DDD0]',
  rejected: 'text-[#A93932] bg-[#FBECEB] border-[#EBC0BC]',
  cancelled: 'text-[#525E69] bg-[#EFF2F4] border-[#DCE2E6]',
  handover_scheduled: 'text-[#2457A7] bg-[#EDF2FA] border-[#C5D5EE]',
  returned: 'text-[#1F6F57] bg-[#E9F4F0] border-[#B8DDD0]',
};

export function ClaimTimeline({ events }: ClaimTimelineProps) {
  return (
    <ol className="relative space-y-6 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-px before:bg-[#DCE2E6]">
      {events.map((event) => {
        const Icon = EVENT_ICON[event.status] ?? Clock;
        const tone = EVENT_COLOR[event.status] ?? EVENT_COLOR.pending;
        return (
          <li key={event.id} className="relative flex gap-4 pl-0">
            <div
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${tone}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-display text-sm font-semibold text-[#17212B]">
                  {event.label}
                </p>
                <span className="text-xs text-[#66717D] tabular-nums">
                  {formatShortDate(event.timestamp)}
                </span>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-[#66717D]">{event.note}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
