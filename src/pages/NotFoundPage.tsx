import { Link } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-16rem)] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#EDF2FA] text-[#2457A7]">
        <Search className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-sm font-medium text-[#66717D] tabular-nums">404</p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#17212B]">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#66717D]">
        The link may have moved or the report may have been removed. Let&apos;s get you back to the main directory.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to="/" className="btn-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
        <Link to="/explore" className="btn-secondary">
          Explore Reports
        </Link>
      </div>
    </div>
  );
}
