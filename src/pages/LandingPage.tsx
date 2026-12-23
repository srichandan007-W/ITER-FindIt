import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Lock,
  ShieldCheck,
  Users,
  CheckSquare,
} from 'lucide-react';
import { HERO_IMAGE } from '../data/mockData';
import { useAppData } from '../context/AppDataContext';
import { ItemCard } from '../components/items/ItemCard';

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
      {/* Editorial Hero Split */}
      <section className="border-b border-[#DCE2E6] bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-6"
          >
            <p className="text-sm font-medium text-[#2457A7]">
              ITER, Bhubaneswar · Campus Lost &amp; Found
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.35rem,4.4vw,3.65rem)] font-bold leading-[1.08] tracking-tight text-[#17212B]">
              Lost something?
              <br />
              Let&apos;s FindIt.
            </h1>
            <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-[#525E69]">
              The campus-wide lost-and-found platform helping ITER students reconnect with
              their belongings.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link to="/report/lost" className="btn-primary !px-5 !py-3">
                Report Lost Item
              </Link>
              <Link to="/report/found" className="btn-secondary !px-5 !py-3">
                Report Found Item
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center justify-center gap-1.5 px-2 py-2.5 text-sm font-medium text-[#2457A7] hover:text-[#1B4383] transition-colors whitespace-nowrap sm:justify-start"
              >
                <span>Explore Items</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:col-span-6"
          >
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-[10px] border border-[#DCE2E6] bg-[#E8ECEF]">
              <img
                src={HERO_IMAGE}
                alt="Everyday student belongings including a matte black water bottle, notebook, glasses, earbuds case, and brass keys on a sunlit university library table"
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </motion.div>
        </div>

        {/* Full-width quiet summary strip below hero */}
        <div className="border-t border-[#EDF0F2] bg-[#FAFBFA]">
          <div className="mx-auto grid max-w-6xl grid-cols-3 divide-x divide-[#DCE2E6] px-4 sm:px-6 lg:px-8">
            <div className="py-5 pr-4">
              <p className="font-display text-2xl font-semibold text-[#17212B] tabular-nums">
                {activeLostCount}
              </p>
              <p className="mt-0.5 text-xs text-[#66717D] sm:text-sm">Active lost reports (demo)</p>
            </div>
            <div className="px-4 py-5 sm:px-6">
              <p className="font-display text-2xl font-semibold text-[#27866A] tabular-nums">
                {activeFoundCount}
              </p>
              <p className="mt-0.5 text-xs text-[#66717D] sm:text-sm">Active found reports (demo)</p>
            </div>
            <div className="py-5 pl-4 sm:pl-6">
              <p className="font-display text-2xl font-semibold text-[#2457A7] tabular-nums">
                {returnedCount}
              </p>
              <p className="mt-0.5 text-xs text-[#66717D] sm:text-sm">Returned examples</p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Reports */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#DCE2E6] pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#17212B] sm:text-3xl">
              Recent campus reports
            </h2>
            <p className="mt-1.5 text-sm text-[#66717D]">
              Latest demonstration lost and found listings reported across ITER.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2457A7] hover:text-[#1B4383] whitespace-nowrap"
          >
            <span>Browse all {items.filter((i) => i.status !== 'hidden').length} reports</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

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
      </section>

      {/* How It Works — Editorial 2x2 numbered list */}
      <section className="border-y border-[#DCE2E6] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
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
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#17212B] sm:text-3xl">
              Built around privacy and trust
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#66717D]">
              This prototype models safe campus handovers using local demo state. It does not claim official institutional endorsement or live identity verification.
            </p>
            <Link
              to="/privacy"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#2457A7] hover:text-[#1B4383]"
            >
              <span>Read privacy information</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-8">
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
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 py-16 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Let&apos;s make lost things find their way home.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#C9D2DB] sm:text-[15px]">
              Post a report in under a minute or browse active campus listings before checking the help desk.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/register"
              className="inline-flex items-center justify-center rounded-lg bg-[#2457A7] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#3168BF] whitespace-nowrap"
            >
              Get Started
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center justify-center rounded-lg border border-white/25 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap"
            >
              Explore Reports
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
