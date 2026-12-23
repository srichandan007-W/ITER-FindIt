import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, Search, GitCompareArrows, ClipboardList } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { formatGreeting, formatRelativeTime } from '../utils/format';
import { computePotentialMatches } from '../utils/matching';
import { MatchCard } from '../components/matching/MatchCard';
import { EmptyState } from '../components/ui/EmptyState';
import { StatusBadge } from '../components/ui/StatusBadge';

export default function DashboardPage() {
  const { user } = useAuth();
  const { items, claims, notifications } = useAppData();

  const myItems = useMemo(
    () => (user ? items.filter((i) => i.reporterId === user.id) : []),
    [items, user]
  );

  const activeReportsCount = myItems.filter((i) => i.status === 'active').length;
  const returnedCount = myItems.filter((i) => i.status === 'returned').length;

  const myClaims = useMemo(
    () =>
      user
        ? claims.filter((c) => c.claimantId === user.id || c.ownerReporterId === user.id)
        : [],
    [claims, user]
  );

  const pendingClaimsCount = myClaims.filter((c) => c.status === 'pending').length;

  const suggestedMatches = useMemo(() => {
    const sourcePool = myItems.filter((i) => i.status === 'active');
    const all = sourcePool.flatMap((src) => computePotentialMatches(src, items, 2));
    return all.sort((a, b) => b.demoScore - a.demoScore).slice(0, 2);
  }, [myItems, items]);

  const recentActivity = useMemo(
    () =>
      notifications
        .filter((n) => !user || n.userId === user.id || n.userId === 'all')
        .slice(0, 5),
    [notifications, user]
  );

  const firstName = user?.name.split(' ')[0] || 'Student';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Welcome & Quick Actions */}
      <div className="mb-8 flex flex-col justify-between gap-6 border-b border-[#DCE2E6] pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-[#66717D]">Student Dashboard · Demo Session</p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#17212B]">
            {formatGreeting()}, {firstName}.
          </h1>
          <p className="mt-2 text-sm text-[#66717D]">
            Track your active reports, review simulated matches, and follow claim updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link to="/report/lost" className="btn-primary">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Report Lost</span>
          </Link>
          <Link to="/report/found" className="btn-secondary">
            <span>Report Found</span>
          </Link>
          <Link to="/explore" className="btn-secondary">
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Explore Items</span>
          </Link>
        </div>
      </div>

      {/* Activity Summary Strip */}
      <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card-surface p-5">
          <p className="text-xs font-medium text-[#66717D]">Active Reports</p>
          <p className="mt-2 font-display text-3xl font-semibold text-[#17212B] tabular-nums">
            {activeReportsCount}
          </p>
          <Link
            to="/my-posts"
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#2457A7] hover:text-[#1B4383]"
          >
            <span>Manage reports</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>

        <div className="card-surface p-5">
          <p className="text-xs font-medium text-[#66717D]">Suggested Matches</p>
          <p className="mt-2 font-display text-3xl font-semibold text-[#2457A7] tabular-nums">
            {suggestedMatches.length}
          </p>
          <Link
            to="/matches"
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#2457A7] hover:text-[#1B4383]"
          >
            <span>View matches</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>

        <div className="card-surface p-5">
          <p className="text-xs font-medium text-[#66717D]">Pending Claims</p>
          <p className="mt-2 font-display text-3xl font-semibold text-[#B87B25] tabular-nums">
            {pendingClaimsCount}
          </p>
          <Link
            to="/claims"
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#2457A7] hover:text-[#1B4383]"
          >
            <span>Review claims</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>

        <div className="card-surface p-5">
          <p className="text-xs font-medium text-[#66717D]">Returned Items</p>
          <p className="mt-2 font-display text-3xl font-semibold text-[#27866A] tabular-nums">
            {returnedCount}
          </p>
          <Link
            to="/my-posts"
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#2457A7] hover:text-[#1B4383]"
          >
            <span>View history</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Suggested Matches */}
        <section className="lg:col-span-8 space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#17212B]">
                Suggested matches
              </h2>
              <p className="mt-1 text-xs text-[#66717D]">
                Simulated comparison suggestions based on your active reports.
              </p>
            </div>
            <Link to="/matches" className="text-xs font-medium text-[#2457A7] hover:text-[#1B4383] whitespace-nowrap">
              View all matches
            </Link>
          </div>

          {suggestedMatches.length > 0 ? (
            <div className="space-y-5">
              {suggestedMatches.map((m) => (
                <MatchCard key={`${m.sourceItem.id}-${m.candidateItem.id}`} match={m} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={GitCompareArrows}
              title="No reports yet."
              description="Start by reporting a lost or found item so we can surface potential matches across campus."
              action={
                <>
                  <Link to="/report/lost" className="btn-primary">
                    Report Lost Item
                  </Link>
                  <Link to="/report/found" className="btn-secondary">
                    Report Found Item
                  </Link>
                </>
              }
            />
          )}
        </section>

        {/* Recent Activity & My Latest Reports */}
        <aside className="lg:col-span-4 space-y-8">
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#17212B]">
                Recent activity
              </h2>
              <Link to="/notifications" className="text-xs font-medium text-[#2457A7] hover:text-[#1B4383]">
                View all
              </Link>
            </div>

            <div className="card-surface divide-y divide-[#EDF0F2]">
              {recentActivity.length > 0 ? (
                recentActivity.map((n) => (
                  <Link
                    key={n.id}
                    to={n.linkTo}
                    className="block p-4 transition-colors hover:bg-[#FAFBFA]"
                  >
                    <p className="text-sm font-medium text-[#17212B] leading-snug">{n.title}</p>
                    <p className="mt-1 text-xs text-[#66717D] tabular-nums">
                      {formatRelativeTime(n.createdAt)}
                    </p>
                  </Link>
                ))
              ) : (
                <p className="p-5 text-sm text-[#66717D]">No recent updates yet.</p>
              )}
            </div>
          </section>

          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#17212B]">
                Your reports
              </h2>
              <Link to="/my-posts" className="text-xs font-medium text-[#2457A7] hover:text-[#1B4383]">
                Manage
              </Link>
            </div>

            {myItems.length > 0 ? (
              <div className="card-surface divide-y divide-[#EDF0F2]">
                {myItems.slice(0, 4).map((item) => (
                  <Link
                    key={item.id}
                    to={`/items/${item.id}`}
                    className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-[#FAFBFA]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#17212B]">{item.title}</p>
                      <p className="mt-0.5 text-xs text-[#66717D]">{item.location}</p>
                    </div>
                    <StatusBadge kind={item.status !== 'active' ? item.status : item.type} />
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={ClipboardList}
                title="No reports posted"
                description="Your submitted lost and found listings will appear here."
              />
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
