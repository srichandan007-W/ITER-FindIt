import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, CheckCircle2, Archive, Eye, ClipboardList } from 'lucide-react';
import { toast } from 'sonner';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { formatShortDate } from '../utils/format';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ItemReport } from '../types';

type TabKey = 'all' | 'lost' | 'found' | 'active' | 'returned' | 'expired';

export default function MyPostsPage() {
  const { items, updateItemStatus, deleteItem } = useAppData();
  const { user } = useAuth();
  const [tab, setTab] = useState<TabKey>('all');
  const [targetAction, setTargetAction] = useState<{
    item: ItemReport;
    kind: 'close' | 'delete' | 'return';
  } | null>(null);

  const myItems = useMemo(() => {
    if (!user) return [];
    const own = items.filter((i) => i.reporterId === user.id);
    return own.filter((item) => {
      if (tab === 'all') return true;
      if (tab === 'lost' || tab === 'found') return item.type === tab;
      return item.status === tab;
    });
  }, [items, user, tab]);

  const handleConfirm = () => {
    if (!targetAction) return;
    const { item, kind } = targetAction;
    if (kind === 'close') {
      updateItemStatus(item.id, 'closed');
      toast.success(`Closed "${item.title}".`);
    } else if (kind === 'return') {
      updateItemStatus(item.id, 'returned');
      toast.success(`Marked "${item.title}" as returned.`);
    } else if (kind === 'delete') {
      deleteItem(item.id);
      toast.success(`Deleted "${item.title}".`);
    }
    setTargetAction(null);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <PageHeader
        eyebrow="Manage Listings"
        title="My reports"
        description="Update status, mark items returned, or archive expired reports you posted."
        action={
          <>
            <Link to="/report/lost" className="btn-primary">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Report Lost</span>
            </Link>
            <Link to="/report/found" className="btn-secondary">
              <span>Report Found</span>
            </Link>
          </>
        }
      />

      <div
        role="tablist"
        aria-label="Filter my reports"
        className="mb-6 flex flex-wrap gap-1.5 rounded-lg border border-[#DCE2E6] bg-[#EFF2F4] p-1 w-fit"
      >
        {(
          [
            { key: 'all', label: 'All' },
            { key: 'lost', label: 'Lost' },
            { key: 'found', label: 'Found' },
            { key: 'active', label: 'Active' },
            { key: 'returned', label: 'Returned' },
            { key: 'expired', label: 'Expired' },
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

      {myItems.length > 0 ? (
        <div className="card-surface divide-y divide-[#EDF0F2]">
          {myItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge kind={item.type} />
                  {item.status !== 'active' && <StatusBadge kind={item.status} />}
                  <span className="text-xs text-[#66717D] tabular-nums">
                    {formatShortDate(item.dateOccurred)}
                  </span>
                </div>
                <Link
                  to={`/items/${item.id}`}
                  className="mt-2 block font-display text-base font-semibold text-[#17212B] hover:text-[#2457A7]"
                >
                  {item.title}
                </Link>
                <p className="mt-0.5 text-xs text-[#66717D]">
                  {item.category} · {item.location} · {item.color}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={`/items/${item.id}`}
                  className="btn-secondary !px-3 !py-1.5 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>View</span>
                </Link>
                {item.status === 'active' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setTargetAction({ item, kind: 'return' })}
                      className="btn-secondary !px-3 !py-1.5 text-xs text-[#1F6F57] hover:bg-[#E9F4F0]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mark Returned</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTargetAction({ item, kind: 'close' })}
                      className="btn-secondary !px-3 !py-1.5 text-xs"
                    >
                      <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Close</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setTargetAction({ item, kind: 'delete' })}
                  aria-label={`Delete ${item.title}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE2E6] text-[#A93932] hover:bg-[#FBECEB]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={ClipboardList}
          title="No reports in this view."
          description="Submit a lost or found report to manage it here."
          action={
            <Link to="/report/lost" className="btn-primary">
              Report Lost Item
            </Link>
          }
        />
      )}

      <ConfirmDialog
        open={Boolean(targetAction)}
        onClose={() => setTargetAction(null)}
        onConfirm={handleConfirm}
        title={
          targetAction?.kind === 'delete'
            ? 'Delete this report?'
            : targetAction?.kind === 'close'
            ? 'Close this report?'
            : 'Mark item as returned?'
        }
        description={
          targetAction?.kind === 'delete'
            ? `"${targetAction.item.title}" will be permanently removed from your local prototype storage.`
            : targetAction?.kind === 'close'
            ? `"${targetAction.item.title}" will be removed from active public listings.`
            : `Confirm that "${targetAction?.item.title}" has been safely recovered.`
        }
        confirmLabel={
          targetAction?.kind === 'delete'
            ? 'Delete Report'
            : targetAction?.kind === 'close'
            ? 'Close Report'
            : 'Mark Returned'
        }
        destructive={targetAction?.kind === 'delete'}
      />
    </div>
  );
}
