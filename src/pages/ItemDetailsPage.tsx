import { useState, FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Flag,
  GitCompareArrows,
  Lock,
  ShieldCheck,
  Pencil,
  Archive,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { formatShortDate } from '../utils/format';
import { computePotentialMatches } from '../utils/matching';
import { ItemVisual } from '../components/items/ItemVisual';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { FormField } from '../components/ui/FormField';
import { ItemCard } from '../components/items/ItemCard';
import { CAMPUS_LOCATIONS, CampusLocation } from '../types';

export default function ItemDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { items, createClaim, updateItem, updateItemStatus, addFlag } = useAppData();
  const { user, isAuthenticated } = useAuth();

  const item = items.find((i) => i.id === id);

  const [claimOpen, setClaimOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [closeOpen, setCloseOpen] = useState(false);
  const [flagOpen, setFlagOpen] = useState(false);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [flagReason, setFlagReason] = useState('');

  const [editTitle, setEditTitle] = useState(item?.title ?? '');
  const [editDescription, setEditDescription] = useState(item?.description ?? '');
  const [editLocation, setEditLocation] = useState<CampusLocation>(item?.location ?? 'Library');

  if (!item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold text-[#17212B]">Report not found</h1>
        <p className="mt-2 text-sm text-[#66717D]">
          This listing may have been removed or the URL is incorrect.
        </p>
        <Link to="/explore" className="btn-primary mt-6">
          Back to Explore
        </Link>
      </div>
    );
  }

  const isOwner = Boolean(user && user.id === item.reporterId);
  const verificationQuestions =
    item.verificationQuestions && item.verificationQuestions.length > 0
      ? item.verificationQuestions
      : [
          { id: 'q-brand', prompt: "What is the item's brand or model (if any)?" },
          {
            id: 'q-mark',
            prompt: 'Does it have a distinctive mark, scratch, sticker, or detail not shown in the public listing?',
          },
        ];

  const potentialMatches = computePotentialMatches(item, items, 3);

  const handleOpenClaim = () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to submit an ownership claim.');
      navigate('/login', { state: { from: `/items/${item.id}` } });
      return;
    }
    setClaimOpen(true);
  };

  const handleSubmitClaim = (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const answerList = verificationQuestions.map((q) => ({
      questionId: q.id,
      questionPrompt: q.prompt,
      answer: (answers[q.id] || '').trim(),
    }));
    if (answerList.some((a) => a.answer.length < 2)) {
      toast.error('Please answer all verification questions before submitting.');
      return;
    }
    const created = createClaim({
      item,
      claimantId: user.id,
      claimantName: user.name,
      answers: answerList,
      additionalDetails: additionalDetails.trim() || undefined,
    });
    setClaimOpen(false);
    toast.success('Claim submitted for review. Contact details remain private.');
    navigate(`/claims/${created.id}`);
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    updateItem(item.id, {
      title: editTitle.trim() || item.title,
      description: editDescription.trim() || item.description,
      location: editLocation,
    });
    setEditOpen(false);
    toast.success('Report updated.');
  };

  const handleSubmitFlag = (e: FormEvent) => {
    e.preventDefault();
    if (!flagReason.trim()) return;
    addFlag({
      itemId: item.id,
      itemTitle: item.title,
      reason: flagReason.trim(),
      reportedBy: user?.name || 'Anonymous student (demo)',
    });
    setFlagReason('');
    setFlagOpen(false);
    toast.success('Report flagged for moderation review.');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <Link
        to="/explore"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#66717D] hover:text-[#17212B]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Explore</span>
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Large Photo */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-[10px] border border-[#DCE2E6] bg-white">
            <ItemVisual
              src={item.imageUrl}
              alt={item.title}
              category={item.category}
              colorHint={item.color}
              aspectClass="aspect-[4/3]"
            />
          </div>

          <div className="mt-6 card-surface p-6">
            <h2 className="font-display text-base font-semibold text-[#17212B]">
              Description
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#525E69]">
              {item.description}
            </p>
            {item.locationDetail && (
              <p className="mt-4 border-t border-[#EDF0F2] pt-4 text-sm text-[#66717D]">
                <strong className="font-medium text-[#17212B]">Area detail:</strong>{' '}
                {item.locationDetail}
              </p>
            )}
          </div>
        </div>

        {/* Right: Structured Metadata & Actions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="card-surface p-6">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge kind={item.type} size="md" />
              {item.status !== 'active' && <StatusBadge kind={item.status} size="md" />}
            </div>

            <h1 className="mt-4 font-display text-2xl font-semibold leading-tight text-[#17212B]">
              {item.title}
            </h1>

            <dl className="mt-6 divide-y divide-[#EDF0F2] border-y border-[#EDF0F2] text-sm">
              <div className="flex items-center justify-between py-3">
                <dt className="text-[#66717D]">Category</dt>
                <dd className="font-medium text-[#17212B]">{item.category}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-[#66717D]">Color</dt>
                <dd className="font-medium text-[#17212B]">{item.color}</dd>
              </div>
              {item.brand && (
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#66717D]">Brand</dt>
                  <dd className="font-medium text-[#17212B]">{item.brand}</dd>
                </div>
              )}
              <div className="flex items-center justify-between py-3">
                <dt className="text-[#66717D]">Location</dt>
                <dd className="font-medium text-[#17212B]">{item.location}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-[#66717D]">
                  {item.type === 'lost' ? 'Date Lost' : 'Date Found'}
                </dt>
                <dd className="font-medium text-[#17212B] tabular-nums">
                  {formatShortDate(item.dateOccurred)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-[#66717D]">Reported On</dt>
                <dd className="text-[#525E69] tabular-nums">
                  {formatShortDate(item.createdAt)}
                </dd>
              </div>
              {item.custodyStatus && (
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="text-[#66717D] shrink-0">Custody</dt>
                  <dd className="text-right font-medium text-[#17212B]">
                    {item.custodyStatus === 'collection_point'
                      ? 'Designated collection point'
                      : 'Held by finder'}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-5 flex items-start gap-2.5 rounded-lg bg-[#F7F8F6] p-3 text-xs leading-relaxed text-[#525E69]">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#2457A7]" aria-hidden="true" />
              <p>
                Reporter contact information and private verification answers are never displayed publicly.
              </p>
            </div>

            {/* Primary Actions */}
            <div className="mt-6 space-y-2.5">
              {item.status === 'active' && item.type === 'lost' && (
                <Link to="/matches" className="btn-primary w-full">
                  <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
                  <span>View Potential Matches</span>
                </Link>
              )}

              {item.status === 'active' && item.type === 'found' && !isOwner && (
                <button type="button" onClick={handleOpenClaim} className="btn-primary w-full">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Claim This Item</span>
                </button>
              )}

              {isOwner && (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditTitle(item.title);
                      setEditDescription(item.description);
                      setEditLocation(item.location);
                      setEditOpen(true);
                    }}
                    className="btn-secondary w-full"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    <span>Edit Report</span>
                  </button>
                  {item.status === 'active' && (
                    <button
                      type="button"
                      onClick={() => setCloseOpen(true)}
                      className="btn-secondary w-full"
                    >
                      <Archive className="h-4 w-4" aria-hidden="true" />
                      <span>Close Report</span>
                    </button>
                  )}
                  {item.status === 'active' && (
                    <button
                      type="button"
                      onClick={() => {
                        updateItemStatus(item.id, 'returned');
                        toast.success('Marked as returned.');
                      }}
                      className="btn-primary sm:col-span-2"
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Mark as Returned</span>
                    </button>
                  )}
                </div>
              )}

              {!isOwner && (
                <button
                  type="button"
                  onClick={() => setFlagOpen(true)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium text-[#66717D] transition-colors hover:bg-[#EFF2F4] hover:text-[#17212B]"
                >
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Flag inaccurate or duplicate report</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Potential Matches */}
      {potentialMatches.length > 0 && item.status === 'active' && (
        <section className="mt-14 border-t border-[#DCE2E6] pt-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#17212B]">
                Similar opposite reports (demo heuristic)
              </h2>
              <p className="mt-1 text-sm text-[#66717D]">
                Simulated suggestions sharing category, color, or nearby campus area.
              </p>
            </div>
            <Link
              to="/matches"
              className="text-sm font-medium text-[#2457A7] hover:text-[#1B4383]"
            >
              Open match comparison
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {potentialMatches.map((m) => (
              <ItemCard key={m.candidateItem.id} item={m.candidateItem} />
            ))}
          </div>
        </section>
      )}

      {/* Claim Ownership Modal */}
      <Modal
        open={claimOpen}
        onClose={() => setClaimOpen(false)}
        title="Claim this found item"
        description="Answer these verification questions carefully. Your responses are sent privately for review and do not automatically approve ownership."
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSubmitClaim} className="space-y-4">
          {verificationQuestions.map((q) => (
            <FormField key={q.id} label={q.prompt} htmlFor={`claim-${q.id}`} required>
              <input
                id={`claim-${q.id}`}
                type="text"
                required
                value={answers[q.id] || ''}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                }
                placeholder="Type your answer..."
                className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
              />
            </FormField>
          ))}

          <FormField label="Additional note (optional)" htmlFor="claim-extra">
            <textarea
              id="claim-extra"
              rows={3}
              value={additionalDetails}
              onChange={(e) => setAdditionalDetails(e.target.value)}
              placeholder="When you were last near this location or preferred campus desk handover time..."
              className="w-full rounded-lg border border-[#DCE2E6] bg-white p-3 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            />
          </FormField>

          <div className="flex justify-end gap-2.5 border-t border-[#EDF0F2] pt-4">
            <button type="button" onClick={() => setClaimOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Submit Claim for Review
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Report Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit report"
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <FormField label="Item Name" htmlFor="edit-title" required>
            <input
              id="edit-title"
              type="text"
              required
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            />
          </FormField>
          <FormField label="Campus Location" htmlFor="edit-location" required>
            <select
              id="edit-location"
              value={editLocation}
              onChange={(e) => setEditLocation(e.target.value as CampusLocation)}
              className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            >
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Description" htmlFor="edit-desc" required>
            <textarea
              id="edit-desc"
              rows={4}
              required
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full rounded-lg border border-[#DCE2E6] bg-white p-3 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            />
          </FormField>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setEditOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Flag Modal */}
      <Modal
        open={flagOpen}
        onClose={() => setFlagOpen(false)}
        title="Flag this report"
        description="Send this listing to the prototype moderation queue for review."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSubmitFlag} className="space-y-4">
          <FormField label="Reason" htmlFor="flag-reason" required>
            <textarea
              id="flag-reason"
              rows={3}
              required
              value={flagReason}
              onChange={(e) => setFlagReason(e.target.value)}
              placeholder="e.g., Duplicate report, inappropriate photo, or private info visible..."
              className="w-full rounded-lg border border-[#DCE2E6] bg-white p-3 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFlagOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Submit Flag
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={closeOpen}
        onClose={() => setCloseOpen(false)}
        onConfirm={() => {
          updateItemStatus(item.id, 'closed');
          toast.success('Report closed.');
        }}
        title="Close this report?"
        description="Closing removes this item from active public search results. You can still view it anytime under My Reports."
        confirmLabel="Close Report"
      />
    </div>
  );
}
