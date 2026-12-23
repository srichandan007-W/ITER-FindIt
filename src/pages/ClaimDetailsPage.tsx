import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Info, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { formatShortDate } from '../utils/format';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ClaimTimeline } from '../components/claims/ClaimTimeline';
import { ItemVisual } from '../components/items/ItemVisual';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export default function ClaimDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { claims, transitionClaimStatus, confirmClaimReturn } = useAppData();
  const { user } = useAuth();
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  const claim = claims.find((c) => c.id === id);

  if (!claim) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold text-[#17212B]">Claim not found</h1>
        <p className="mt-2 text-sm text-[#66717D]">This claim record does not exist in local storage.</p>
        <Link to="/claims" className="btn-primary mt-6">
          Back to My Claims
        </Link>
      </div>
    );
  }

  const canReviewDemo =
    user && (user.id === claim.ownerReporterId || user.role === 'admin' || true);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <Link
        to="/claims"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#66717D] hover:text-[#17212B]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to My Claims</span>
      </Link>

      <div className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-[#DCE2E6] pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge kind={claim.returnConfirmed ? 'returned' : claim.status} size="md" />
            <span className="text-xs text-[#66717D] tabular-nums">
              Submitted {formatShortDate(claim.createdAt)}
            </span>
          </div>
          <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-[#17212B] sm:text-3xl">
            Claim for {claim.itemTitle}
          </h1>
          <p className="mt-1.5 text-sm text-[#66717D]">
            {claim.itemCategory} · {claim.itemLocation}
          </p>
        </div>

        <Link to={`/items/${claim.itemId}`} className="btn-secondary">
          View Item Listing
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Verification Timeline */}
          <section className="card-surface p-6">
            <h2 className="font-display text-base font-semibold text-[#17212B]">
              Verification timeline
            </h2>
            <div className="mt-5">
              <ClaimTimeline events={claim.timeline} />
            </div>
          </section>

          {/* Submitted Answers */}
          <section className="card-surface p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-semibold text-[#17212B]">
                Ownership responses
              </h2>
              <span className="inline-flex items-center gap-1 text-xs text-[#66717D]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Private review view</span>
              </span>
            </div>

            <dl className="mt-4 divide-y divide-[#EDF0F2] text-sm">
              {claim.answers.map((entry) => (
                <div key={entry.questionId} className="py-3.5">
                  <dt className="font-medium text-[#525E69]">{entry.questionPrompt}</dt>
                  <dd className="mt-1.5 text-[#17212B]">{entry.answer}</dd>
                </div>
              ))}
              {claim.additionalDetails && (
                <div className="py-3.5">
                  <dt className="font-medium text-[#525E69]">Additional note</dt>
                  <dd className="mt-1.5 text-[#17212B]">{claim.additionalDetails}</dd>
                </div>
              )}
            </dl>
          </section>
        </div>

        {/* Right Column: Item preview & Mock Review Actions */}
        <aside className="space-y-6 lg:col-span-5">
          <div className="card-surface overflow-hidden">
            <ItemVisual
              src={claim.itemImageUrl}
              alt={claim.itemTitle}
              category={claim.itemCategory}
            />
            <div className="p-5">
              <p className="text-xs font-medium text-[#66717D]">Privacy status</p>
              <p className="mt-1 text-sm leading-relaxed text-[#525E69]">
                Personal phone numbers and email addresses are never automatically revealed—even after claim approval.
              </p>
            </div>
          </div>

          <div className="card-surface p-5 space-y-4">
            <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#525E69]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2457A7]" aria-hidden="true" />
              <p>
                Claims are never auto-approved. Use these explicit prototype review buttons to test the full verification workflow locally.
              </p>
            </div>

            {claim.status === 'pending' && canReviewDemo && (
              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    transitionClaimStatus(claim.id, 'approved');
                    toast.success('Claim marked Approved (demo review).');
                  }}
                  className="btn-primary w-full"
                >
                  Approve Claim (Demo Review)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    transitionClaimStatus(claim.id, 'rejected');
                    toast.info('Claim marked Rejected (demo review).');
                  }}
                  className="btn-secondary w-full"
                >
                  Reject Claim (Demo Review)
                </button>
              </div>
            )}

            {claim.status === 'approved' && !claim.returnConfirmed && (
              <div className="space-y-3 border-t border-[#EDF0F2] pt-4">
                <p className="text-xs text-[#1F6F57] font-medium">
                  Safe handover ready — meet at the designated campus desk.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    confirmClaimReturn(claim.id);
                    toast.success('Return confirmed and listing updated.');
                  }}
                  className="btn-primary w-full"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Confirm Item Return</span>
                </button>
              </div>
            )}

            {claim.returnConfirmed && (
              <div className="rounded-lg bg-[#E9F4F0] p-3.5 text-xs font-medium text-[#1F6F57]">
                Return confirmed. This item is now marked Returned in the campus directory.
              </div>
            )}

            {claim.status === 'pending' && (
              <button
                type="button"
                onClick={() => setConfirmCancelOpen(true)}
                className="w-full rounded-lg py-2 text-xs font-medium text-[#A93932] hover:bg-[#FBECEB] transition-colors"
              >
                Cancel this claim
              </button>
            )}
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmCancelOpen}
        onClose={() => setConfirmCancelOpen(false)}
        onConfirm={() => {
          transitionClaimStatus(claim.id, 'cancelled');
          toast.info('Claim cancelled.');
        }}
        title="Cancel ownership claim?"
        description="You will need to submit a new verification request if you still believe this item belongs to you."
        confirmLabel="Cancel Claim"
        destructive
      />
    </div>
  );
}
