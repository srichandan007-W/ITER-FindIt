import { Link } from 'react-router-dom';
import { ArrowLeftRight, ArrowRight } from 'lucide-react';
import { MatchSuggestion } from '../../types';
import { formatShortDate } from '../../utils/format';
import { ItemVisual } from '../items/ItemVisual';
import { StatusBadge } from '../ui/StatusBadge';

interface MatchCardProps {
  match: MatchSuggestion;
}

export function MatchCard({ match }: MatchCardProps) {
  const { sourceItem, candidateItem, demoScore, matchedAttributes } = match;

  return (
    <article className="card-surface overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE2E6] bg-[#FAFBFA] px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          <span className="font-display font-semibold text-[#17212B]">Potential Match</span>
          <span aria-hidden="true" className="text-[#C3CCD2]">·</span>
          <span className="text-xs text-[#66717D]">
            Simulated match score:{' '}
            <strong className="font-semibold text-[#2457A7] tabular-nums">{demoScore}%</strong>
            {' '}(demo heuristic)
          </span>
        </div>
        <span className="text-xs text-[#66717D]">
          Shared: {matchedAttributes.join(' · ')}
        </span>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-5 p-5 md:grid-cols-[1fr_auto_1fr]">
        {/* Source Item */}
        <div className="flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row">
          <div className="w-full shrink-0 overflow-hidden rounded-lg sm:w-32 md:w-full lg:w-32">
            <ItemVisual
              src={sourceItem.imageUrl}
              alt={sourceItem.title}
              category={sourceItem.category}
              colorHint={sourceItem.color}
            />
          </div>
          <div className="min-w-0 flex-1">
            <StatusBadge kind={sourceItem.type} />
            <h3 className="mt-2 font-display text-[15px] font-semibold text-[#17212B]">
              {sourceItem.title}
            </h3>
            <p className="mt-1 text-xs text-[#66717D]">
              {sourceItem.category} · {sourceItem.color}
            </p>
            <p className="mt-1 text-xs text-[#66717D] tabular-nums">
              {sourceItem.location} · {formatShortDate(sourceItem.dateOccurred)}
            </p>
          </div>
        </div>

        <div className="hidden items-center justify-center md:flex">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE2E6] bg-[#F7F8F6] text-[#66717D]">
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          </div>
        </div>

        {/* Candidate Match */}
        <div className="flex flex-col gap-3 border-t border-[#EDF0F2] pt-5 sm:flex-row md:flex-col md:border-t-0 md:pt-0 lg:flex-row">
          <div className="w-full shrink-0 overflow-hidden rounded-lg sm:w-32 md:w-full lg:w-32">
            <ItemVisual
              src={candidateItem.imageUrl}
              alt={candidateItem.title}
              category={candidateItem.category}
              colorHint={candidateItem.color}
            />
          </div>
          <div className="min-w-0 flex-1">
            <StatusBadge kind={candidateItem.type} />
            <h3 className="mt-2 font-display text-[15px] font-semibold text-[#17212B]">
              {candidateItem.title}
            </h3>
            <p className="mt-1 text-xs text-[#66717D]">
              {candidateItem.category} · {candidateItem.color}
            </p>
            <p className="mt-1 text-xs text-[#66717D] tabular-nums">
              {candidateItem.location} · {formatShortDate(candidateItem.dateOccurred)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF0F2] px-5 py-3.5">
        <p className="text-xs text-[#66717D]">
          Not an automatic verification. Always review details before submitting a claim.
        </p>
        <div className="flex items-center gap-3">
          <Link
            to={`/items/${sourceItem.id}`}
            className="text-xs font-medium text-[#525E69] hover:text-[#17212B] whitespace-nowrap"
          >
            View Source
          </Link>
          <Link
            to={`/items/${candidateItem.id}`}
            className="btn-primary !px-3.5 !py-2 text-xs"
          >
            <span>Compare &amp; Inspect</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
