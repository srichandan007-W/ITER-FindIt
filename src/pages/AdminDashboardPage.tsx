import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, EyeOff, Eye, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { formatShortDate } from '../utils/format';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

type AdminTab = 'overview' | 'flagged' | 'claims' | 'users' | 'activity';

export default function AdminDashboardPage() {
  const { items, claims, flags, notifications, updateItemStatus, updateFlagStatus, transitionClaimStatus } =
    useAppData();
  const { allUsers, toggleUserSuspension } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');

  const openFlags = flags.filter((f) => f.status === 'open');
  const pendingClaims = claims.filter((c) => c.status === 'pending');
  const activeReports = items.filter((i) => i.status === 'active');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <PageHeader
        eyebrow="Moderation Console · Local Prototype"
        title="Admin dashboard"
        description="Review flagged reports, inspect pending claims, and test demo account moderation locally."
      />

      <div className="mb-8 flex items-start gap-3 rounded-[10px] border border-[#E7D3B0] bg-[#F9F2E6] p-4 text-sm leading-relaxed text-[#7A5114]">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p>
          <strong>Prototype simulation:</strong> This moderation dashboard runs purely in your browser using local mock state. It does not enforce real administrative authorization or backend security.
        </p>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Admin sections"
        className="mb-8 flex flex-wrap gap-1.5 rounded-lg border border-[#DCE2E6] bg-[#EFF2F4] p-1 w-fit"
      >
        {(
          [
            { key: 'overview', label: 'Overview' },
            { key: 'flagged', label: `Reported Content (${openFlags.length})` },
            { key: 'claims', label: `Pending Reviews (${pendingClaims.length})` },
            { key: 'users', label: 'User Management' },
            { key: 'activity', label: 'Platform Activity' },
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

      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="card-surface p-5">
              <p className="text-xs font-medium text-[#66717D]">Active Listings</p>
              <p className="mt-2 font-display text-3xl font-semibold text-[#17212B] tabular-nums">
                {activeReports.length}
              </p>
            </div>
            <div className="card-surface p-5">
              <p className="text-xs font-medium text-[#66717D]">Open Flags</p>
              <p className="mt-2 font-display text-3xl font-semibold text-[#C84A42] tabular-nums">
                {openFlags.length}
              </p>
            </div>
            <div className="card-surface p-5">
              <p className="text-xs font-medium text-[#66717D]">Pending Claims</p>
              <p className="mt-2 font-display text-3xl font-semibold text-[#B87B25] tabular-nums">
                {pendingClaims.length}
              </p>
            </div>
            <div className="card-surface p-5">
              <p className="text-xs font-medium text-[#66717D]">Demo Users</p>
              <p className="mt-2 font-display text-3xl font-semibold text-[#2457A7] tabular-nums">
                {allUsers.length}
              </p>
            </div>
          </div>

          <div className="card-surface overflow-x-auto">
            <div className="border-b border-[#DCE2E6] px-5 py-4">
              <h2 className="font-display text-base font-semibold text-[#17212B]">
                Recent item reports
              </h2>
            </div>
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-[#EDF0F2] bg-[#FAFBFA] text-xs font-medium text-[#66717D]">
                <tr>
                  <th className="px-5 py-3">Item</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF0F2]">
                {items.slice(0, 8).map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAFBFA]">
                    <td className="px-5 py-3.5">
                      <Link to={`/items/${item.id}`} className="font-medium text-[#17212B] hover:text-[#2457A7]">
                        {item.title}
                      </Link>
                      <p className="text-xs text-[#66717D]">{item.reporterName}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge kind={item.status !== 'active' ? item.status : item.type} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#525E69]">{item.location}</td>
                    <td className="px-5 py-3.5 text-xs text-[#66717D] tabular-nums">
                      {formatShortDate(item.dateOccurred)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {item.status === 'hidden' ? (
                        <button
                          type="button"
                          onClick={() => {
                            updateItemStatus(item.id, 'active');
                            toast.success('Report restored to active directory.');
                          }}
                          className="btn-secondary !px-3 !py-1.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Unhide</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            updateItemStatus(item.id, 'hidden');
                            toast.info('Report hidden from public search (demo).');
                          }}
                          className="btn-secondary !px-3 !py-1.5 text-xs"
                        >
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Hide</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'flagged' && (
        <div className="card-surface divide-y divide-[#EDF0F2]">
          {flags.map((flag) => (
            <div key={flag.id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#66717D]">
                  <span className="font-medium text-[#17212B]">{flag.status.toUpperCase()}</span>
                  <span aria-hidden="true">·</span>
                  <span>Flagged by {flag.reportedBy}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatShortDate(flag.createdAt)}</span>
                </div>
                <Link
                  to={`/items/${flag.itemId}`}
                  className="mt-1.5 block font-display text-base font-semibold text-[#17212B] hover:text-[#2457A7]"
                >
                  {flag.itemTitle}
                </Link>
                <p className="mt-1 text-sm text-[#525E69]">{flag.reason}</p>
              </div>
              {flag.status === 'open' && (
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      updateItemStatus(flag.itemId, 'hidden');
                      updateFlagStatus(flag.id, 'resolved');
                      toast.success('Post hidden and flag resolved.');
                    }}
                    className="btn-primary !px-3.5 !py-2 text-xs"
                  >
                    Hide Post &amp; Resolve
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateFlagStatus(flag.id, 'dismissed');
                      toast.info('Flag dismissed.');
                    }}
                    className="btn-secondary !px-3.5 !py-2 text-xs"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'claims' && (
        <div className="card-surface divide-y divide-[#EDF0F2]">
          {claims.map((claim) => (
            <div key={claim.id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <StatusBadge kind={claim.returnConfirmed ? 'returned' : claim.status} />
                  <span className="text-xs text-[#66717D] tabular-nums">
                    {formatShortDate(claim.createdAt)}
                  </span>
                </div>
                <Link
                  to={`/claims/${claim.id}`}
                  className="mt-2 block font-display text-base font-semibold text-[#17212B] hover:text-[#2457A7]"
                >
                  {claim.itemTitle}
                </Link>
                <p className="mt-0.5 text-xs text-[#66717D]">
                  Claimant: {claim.claimantName} · {claim.answers.length} verification answers
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <Link to={`/claims/${claim.id}`} className="btn-secondary !px-3 !py-1.5 text-xs">
                  Inspect
                </Link>
                {claim.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        transitionClaimStatus(claim.id, 'approved');
                        toast.success('Claim approved (demo).');
                      }}
                      className="btn-primary !px-3 !py-1.5 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        transitionClaimStatus(claim.id, 'rejected');
                        toast.info('Claim rejected (demo).');
                      }}
                      className="btn-secondary !px-3 !py-1.5 text-xs text-[#A93932]"
                    >
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reject</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-[#DCE2E6] bg-[#FAFBFA] text-xs font-medium text-[#66717D]">
              <tr>
                <th className="px-5 py-3.5">Demo Account</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0F2]">
              {allUsers.map((u) => (
                <tr key={u.id} className="hover:bg-[#FAFBFA]">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#17212B]">{u.name}</p>
                    <p className="text-xs text-[#66717D]">{u.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#525E69] capitalize">{u.role}</td>
                  <td className="px-5 py-3.5 text-xs font-medium">
                    <span className={u.suspended ? 'text-[#A93932]' : 'text-[#1F6F57]'}>
                      {u.suspended ? 'Suspended' : 'Active'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        toggleUserSuspension(u.id);
                        toast.info(
                          u.suspended
                            ? `Restored demo account ${u.name}.`
                            : `Suspended demo account ${u.name}.`
                        );
                      }}
                      className="btn-secondary !px-3 !py-1.5 text-xs"
                    >
                      {u.suspended ? 'Restore' : 'Suspend'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'activity' && (
        <div className="card-surface divide-y divide-[#EDF0F2]">
          {notifications.slice(0, 12).map((n) => (
            <div key={n.id} className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-[#17212B]">{n.title}</p>
                <p className="mt-0.5 text-xs text-[#66717D]">{n.message}</p>
              </div>
              <span className="text-xs text-[#66717D] tabular-nums shrink-0">
                {formatShortDate(n.createdAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
