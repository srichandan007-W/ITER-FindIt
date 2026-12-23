import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { GitCompareArrows, Info } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { computePotentialMatches } from '../utils/matching';
import { PageHeader } from '../components/ui/PageHeader';
import { MatchCard } from '../components/matching/MatchCard';
import { EmptyState } from '../components/ui/EmptyState';

export default function MatchesPage() {
  const { items } = useAppData();
  const { user } = useAuth();
  const [scope, setScope] = useState<'mine' | 'campus'>('campus');

  const matches = useMemo(() => {
    const activeLost = items.filter((i) => {
      if (i.status !== 'active' || i.type !== 'lost') return false;
      if (scope === 'mine' && user) return i.reporterId === user.id;
      return true;
    });

    const foundPairs = activeLost.flatMap((lostItem) =>
      computePotentialMatches(lostItem, items, 3)
    );
    return foundPairs.sort((a, b) => b.demoScore - a.demoScore);
  }, [items, scope, user]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <PageHeader
        eyebrow="Simulated Comparison Engine"
        title="Suggested matches"
        description="Compare lost and found reports that share category, color, brand, or nearby campus locations."
        action={
          <div
            role="tablist"
            aria-label="Match scope"
            className="inline-flex items-center rounded-lg border border-[#DCE2E6] bg-[#EFF2F4] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'campus'}
              onClick={() => setScope('campus')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                scope === 'campus'
                  ? 'bg-white text-[#17212B] shadow-[0_1px_2px_rgba(23,33,43,0.06)]'
                  : 'text-[#525E69] hover:text-[#17212B]'
              }`}
            >
              All Campus Pairs
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'mine'}
              onClick={() => setScope('mine')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                scope === 'mine'
                  ? 'bg-white text-[#17212B] shadow-[0_1px_2px_rgba(23,33,43,0.06)]'
                  : 'text-[#525E69] hover:text-[#17212B]'
              }`}
            >
              My Lost Items
            </button>
          </div>
        }
      />

      <div className="mb-8 flex items-start gap-3 rounded-[10px] border border-[#DCE2E6] bg-white p-4 text-sm leading-relaxed text-[#525E69]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2457A7]" aria-hidden="true" />
        <p>
          <strong className="font-medium text-[#17212B]">Prototype notice:</strong> No automated image-recognition backend is connected yet. Every &ldquo;Potential Match&rdquo; and percentage below is a simulated heuristic score calculated from text attributes only—never a probability of ownership.
        </p>
      </div>

      {matches.length > 0 ? (
        <div className="space-y-6">
          {matches.map((match) => (
            <MatchCard
              key={`${match.sourceItem.id}-${match.candidateItem.id}`}
              match={match}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={GitCompareArrows}
          title="No potential matches found right now."
          description={
            scope === 'mine'
              ? 'Switch to All Campus Pairs or submit a lost item report to discover possible matches.'
              : 'New suggestions appear automatically as matching lost and found reports are added.'
          }
          action={
            <>
              {scope === 'mine' && (
                <button type="button" onClick={() => setScope('campus')} className="btn-secondary">
                  View All Campus Pairs
                </button>
              )}
              <Link to="/report/lost" className="btn-primary">
                Report Lost Item
              </Link>
            </>
          }
        />
      )}
    </div>
  );
}
