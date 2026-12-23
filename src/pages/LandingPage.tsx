import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Lock,
  ShieldCheck,
  Users,
  CheckSquare,
  PackageOpen,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { ItemCard } from '../components/items/ItemCard';
import { EmptyState } from '../components/ui/EmptyState';

const CampusLostFoundScene = lazy(() =>
  import('../components/three/CampusLostFoundScene').then((m) => ({
    default: m.CampusLostFoundScene,
  }))
);

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Report an Item',
    description:
      'Submit a clear listing for something you lost or found on campus—include category, location, date, and an optional photograph.',
  },
  {
    number: '02',
    title: 'Discover Potential Matches',
    description:
      'Our prototype compares opposite reports by category, color, brand, and nearby campus areas to highlight promising candidates.',
  },
  {
    number: '03',
    title: 'Verify Ownership',
    description:
      'Claimants answer private verification questions set by the finder. Personal contact details stay hidden during review.',
  },
  {
    number: '04',
    title: 'Recover Your Belongings',
    description:
      'Once approved, arrange a safe handover at a campus collection point or desk and confirm the return so listings stay current.',
  },
];

const TRUST_POINTS = [
  {
    Icon: Users,
    title: 'Student-focused community',
    description:
      'Built specifically for everyday campus locations across ITER, Bhubaneswar—libraries, labs, academic blocks, and canteens.',
  },
  {
    Icon: Lock,
    title: 'Private contact information',
    description:
      'Phone numbers and email addresses are never published on public item listings or search cards.',
  },
  {
    Icon: ShieldCheck,
    title: 'Ownership verification',
    description:
      'Found items require answers to private questions before a claim moves to handover review.',
  },
  {
    Icon: CheckSquare,
    title: 'Moderated reports',
    description:
      'Students can flag duplicates or inaccurate listings, supported by a transparent moderation queue.',
  },
];

export default function LandingPage() {
  const { items } = useAppData();

  const recentItems = items
    .filter((i) => i.status === 'active')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  const activeLostCount = items.filter((i) => i.type === 'lost' && i.status === 'active').length;
  const activeFoundCount = items.filter((i) => i.type === 'found' && i.status === 'active').length;
  const returnedCount = items.filter((i) => i.status === 'returned').length;

  return (
    <div className="bg-[#F7F8F6]">
      {/* Seamless Open-Canvas Editorial Hero with Floating 3D Objects */}
      <section
        className="relative overflow-hidden border-b border-[#E3E8EC] bg-[#FCFCFB]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(23,33,43,0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(23,33,43,0.032) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      >
        <div className="relative mx-auto grid min-h-[560px] max-w-7xl grid-cols-1 items-center gap-4 px-4 pt-10 pb-8 sm:px-6 md:pt-14 lg:min-h-[640px] lg:grid-cols-12 lg:gap-0 lg:px-8 lg:py-0">
          {/* Left Editorial Typography Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col justify-center lg:col-span-5 lg:py-16"
          >
            <div className="flex items-center gap-3 text-[11px] font-medium tracking-[0.14em] text-[#66717D] uppercase">
              <span className="h-px w-6 bg-[#9BA5B0]" aria-hidden="true" />
              <span>Campus Lost &amp; Found · ITER, Bhubaneswar</span>
            </div>

            <h1 className="mt-5 font-display text-[clamp(2.85rem,5.4vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.03em] text-[#141E28]">
              Lost
              <br />
              something<span className="text-[#C84A42]">?</span>
              <br />
              Let&apos;s <span className="text-[#1F54AE]">FindIt.</span>
            </h1>

            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#525E69] sm:text-[17px]">
              A smarter way for ITER students to reconnect with their belongings.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/report/lost"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-[#C84A42] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B23E37] whitespace-nowrap"
              >
                Report Lost
              </Link>
              <Link
                to="/report/found"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-[#27866A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1F6F57] whitespace-nowrap"
              >
                Report Found
              </Link>
              <Link
                to="/explore"
                className="ml-1 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#17212B] underline decoration-[#17212B]/40 underline-offset-4 transition-colors hover:text-[#1F54AE] hover:decoration-[#1F54AE] whitespace-nowrap"
              >
                <span>Explore Items</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>

          {/* Right Seamless Open-Canvas Floating 3D Stage */}
          <div className="relative h-[340px] w-full sm:h-[420px] lg:col-span-7 lg:h-[640px]">
            <Suspense fallback={<div className="h-full w-full" />}>
              <CampusLostFoundScene />
            </Suspense>
          </div>
        </div>

        {/* Quiet bottom editorial scroll cue */}
        <div className="pointer-events-none mx-auto flex max-w-7xl items-center justify-between px-4 pb-4 text-[10px] font-medium tracking-[0.16em] text-[#7A8591] uppercase sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-px bg-[#C7D0D7]" aria-hidden="true" />
            <span>Scroll</span>
          </div>
        </div>

        {/* Full-width quiet summary strip below hero */}
        <div className="border-t border-[#EDF0F2] bg-[#FAFBFA]">
          <div className="mx-auto grid max-w-6xl grid-cols-3 divide-x divide-[#DCE2E6] px-4 sm:px-6 lg:px-8">
            <div className="py-5 pr-3 sm:pr-4">
              <p className="font-display text-2xl font-semibold text-[#17212B] tabular-nums">
                {activeLostCount}
              </p>
              <p className="mt-0.5 text-[11px] text-[#66717D] sm:text-sm">Active lost reports</p>
            </div>
            <div className="px-3 py-5 sm:px-6">
              <p className="font-display text-2xl font-semibold text-[#27866A] tabular-nums">
                {activeFoundCount}
              </p>
              <p className="mt-0.5 text-[11px] text-[#66717D] sm:text-sm">Active found reports</p>
            </div>
            <div className="py-5 pl-3 sm:pl-6">
              <p className="font-display text-2xl font-semibold text-[#2457A7] tabular-nums">
                {returnedCount}
              </p>
              <p className="mt-0.5 text-[11px] text-[#66717D] sm:text-sm">Items returned</p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Reports */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#DCE2E6] pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#17212B] sm:text-3xl">
              Recent campus reports
            </h2>
            <p className="mt-1.5 text-sm text-[#66717D]">
              {recentItems.length > 0
                ? 'Latest lost and found listings submitted across ITER.'
                : 'No pre-loaded items. Start by submitting the first campus report.'}
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2457A7] hover:text-[#1B4383] whitespace-nowrap"
          >
            <span>Open Explore directory</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {recentItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentItems.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.3, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
              >
                <ItemCard item={item} />
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={PackageOpen}
            title="No lost or found reports yet."
            description="The directory is clear and ready for real campus reports. Sign in with a demo session to post a lost or found item."
            action={
              <>
                <Link to="/report/lost" className="btn-primary min-h-[44px]">
                  Report Lost Item
                </Link>
                <Link to="/report/found" className="btn-secondary min-h-[44px]">
                  Report Found Item
                </Link>
              </>
            }
          />
        )}
      </section>

      {/* How It Works */}
      <section className="border-y border-[#DCE2E6] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#17212B] sm:text-3xl">
              How ITER FindIt works
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#66717D] sm:text-[15px]">
              A straightforward four-step workflow designed to return misplaced items safely without exposing personal details.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-10 border-t border-[#DCE2E6] pt-10 md:grid-cols-2">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div key={step.number} className="flex gap-5">
                <span className="font-display text-xl font-semibold text-[#2457A7] tabular-nums shrink-0">
                  {step.number}
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#17212B]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#66717D]">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2457A7] hover:text-[#1B4383]"
            >
              <span>Read the full recovery guide</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Trust & Privacy */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#17212B] sm:text-3xl">
              Built around privacy and trust
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#66717D]">
              This prototype models safe campus handovers using local browser storage. It does not claim official institutional endorsement or live identity verification.
            </p>
            <Link
              to="/privacy"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#2457A7] hover:text-[#1B4383]"
            >
              <span>Read privacy information</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
            {TRUST_POINTS.map(({ Icon, title, description }) => (
              <div key={title} className="card-surface p-6">
                <Icon className="h-5 w-5 text-[#2457A7]" aria-hidden="true" />
                <h3 className="mt-4 font-display text-base font-semibold text-[#17212B]">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#66717D]">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-[#DCE2E6] bg-[#17212B] text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Let&apos;s make lost things find their way home.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#C9D2DB] sm:text-[15px]">
              Post a report in under a minute or explore listings from your phone or desktop.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center shrink-0">
            <Link
              to="/register"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#2457A7] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#3168BF] whitespace-nowrap"
            >
              Get Started
            </Link>
            <Link
              to="/explore"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/25 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap"
            >
              Explore Reports
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
