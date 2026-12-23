import { Link } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';

const STEPS = [
  {
    step: '01',
    title: 'Report a lost or found item',
    body: 'Provide the item name, category, color, approximate date, and campus location such as the Central Library, Canteen, Academic Block, or Laboratory. Avoid posting sensitive identifiers like roll numbers or ID card digits publicly.',
  },
  {
    step: '02',
    title: 'Explore and compare potential matches',
    body: 'Search active listings using keyword, category, and location filters. On the Matches page, ITER FindIt compares lost and found items using a transparent heuristic score based on shared category, color, brand, and nearby areas.',
  },
  {
    step: '03',
    title: 'Submit private ownership verification',
    body: 'When you spot your item listed as found, submit a claim answering specific ownership questions—such as hidden scuff marks, internal contents, or unique traits. Expected answers are never displayed publicly.',
  },
  {
    step: '04',
    title: 'Coordinate safe handover and confirm return',
    body: 'Once a claim passes review, arrange pickup at a visible campus desk or designated collection point. Confirming the return closes the listing so future searches stay accurate.',
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <PageHeader
        eyebrow="Guide"
        title="How ITER FindIt works"
        description="A calm, privacy-conscious workflow to help students recover misplaced belongings across campus."
      />

      <div className="divide-y divide-[#DCE2E6] border-b border-[#DCE2E6]">
        {STEPS.map((item) => (
          <section key={item.step} className="grid grid-cols-1 gap-4 py-8 sm:grid-cols-12">
            <div className="sm:col-span-2">
              <span className="font-display text-2xl font-semibold text-[#2457A7] tabular-nums">
                {item.step}
              </span>
            </div>
            <div className="sm:col-span-10">
              <h2 className="font-display text-xl font-semibold text-[#17212B]">{item.title}</h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#525E69]">{item.body}</p>
            </div>
          </section>
        ))}
      </div>

      <div className="mt-10 card-surface flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-display text-base font-semibold text-[#17212B]">
            Ready to post or look for an item?
          </h3>
          <p className="mt-1 text-sm text-[#66717D]">
            Browse active reports or submit a new listing in under a minute.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link to="/report/lost" className="btn-primary">
            Report Lost Item
          </Link>
          <Link to="/explore" className="btn-secondary">
            Explore Items
          </Link>
        </div>
      </div>
    </div>
  );
}
