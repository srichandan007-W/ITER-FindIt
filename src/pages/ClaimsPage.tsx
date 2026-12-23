import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { formatShortDate } from '../utils/format';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';

export default function ClaimsPage() {
  const { claims } = useAppData();
  const { user } = useAuth();
  const [tab, setTab] = useState<'all' | 'submitted' | 'received'>('all');

  const userClaims = useMemo(() => {
    if (!user) return [];
    return claims.filter((c) => {
      const isSubmittedByMe = c.claimantId === user.id;
      const isReceivedByMe = c.ownerReporterId === user.id;
      if (user.role === 'admin') return true;
      if (tab === 'submitted') return isSubmittedByMe;
      if (tab === 'received') return isReceivedByMe;
      return isSubmittedByMe || isReceivedByMe;
    });
  }, [claims, user, tab]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <PageHeader
        eyebrow="Verification Tracking"
        title="My claims"
        description="Track ownership verification requests you submitted and claims received on items you found."
        action={
          <div
            role="tablist"
            aria-label="Filter claims"
            className="inline-flex items-center rounded-lg border border-[#DCE2E6] bg-[#EFF2F4] p-1"
          >
            {(
              [
                { key: 'all', label: 'All' },
                { key: 'submitted', label: 'Submitted' },
                { key: 'received', label: 'Received' },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  tab === t.key
                    ? 'bg-white text-[#17212B] shadow-[0_1px_2px_rgba(23,33,43,0.06)]'
                    : 'text-[#525E69] hover:text-[#17212B]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        }
      />

      {userClaims.length > 0 ? (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-[#DCE2E6] bg-[#FAFBFA] text-xs font-medium text-[#66717D]">
              <tr>
                <th className="px-5 py-3.5">Found Item</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Updated</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0F2]">
              {userClaims.map((claim) => {
                const isClaimant = user?.id === claim.claimantId;
                return (
                  <tr key={claim.id} className="hover:bg-[#FAFBFA] transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#17212B]">{claim.itemTitle}</p>
                      <p className="mt-0.5 text-xs text-[#66717D]">
                        {claim.itemCategory} · {claim.itemLocation}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#525E69]">
                      {isClaimant ? 'You claimed' : 'Received claim'}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge kind={claim.returnConfirmed ? 'returned' : claim.status} />
                    </td>
                    <td className="px-5 py-4 text-xs text-[#66717D] tabular-nums">
                      {formatShortDate(claim.updatedAt)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/claims/${claim.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#2457A7] hover:text-[#1B4383]"
                      >
                        <span>View details</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={ShieldCheck}
          title="No ownership claims yet."
          description="When you claim a found item or receive a claim on one of your reports, its verification timeline will appear here."
          action={
            <Link to="/explore" className="btn-primary">
              Browse Found Items
            </Link>
          }
        />
      )}
    </div>
  );
}
