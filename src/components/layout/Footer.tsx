import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#DCE2E6] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              to="/"
              className="font-display text-lg font-bold tracking-tight text-[#17212B]"
            >
              ITER <span className="text-[#2457A7]">FindIt</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#66717D]">
              A student-focused campus lost-and-found platform built for ITER, Bhubaneswar.
              This frontend prototype uses local demonstration data and browser storage.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#17212B]">Platform</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#66717D]">
              <li>
                <Link to="/explore" className="hover:text-[#17212B] transition-colors">
                  Explore Reports
                </Link>
              </li>
              <li>
                <Link to="/report/lost" className="hover:text-[#17212B] transition-colors">
                  Report Lost Item
                </Link>
              </li>
              <li>
                <Link to="/report/found" className="hover:text-[#17212B] transition-colors">
                  Report Found Item
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-[#17212B] transition-colors">
                  How It Works
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#17212B]">Trust &amp; Help</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#66717D]">
              <li>
                <Link to="/privacy" className="hover:text-[#17212B] transition-colors">
                  Privacy Information
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#17212B] transition-colors">
                  Admin Prototype
                </Link>
              </li>
              <li>
                <a
                  href="mailto:support-placeholder@iter-findit.example"
                  className="hover:text-[#17212B] transition-colors"
                >
                  Contact (placeholder)
                </a>
              </li>
              <li>
                <Link to="/privacy#report-issue" className="hover:text-[#17212B] transition-colors">
                  Report an Issue
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#EDF0F2] pt-6 text-xs text-[#66717D] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} ITER FindIt — Student Community Prototype, Bhubaneswar, Odisha.</p>
          <p>Demo listings &amp; simulated verification workflows. No real personal contact details exposed.</p>
        </div>
      </div>
    </footer>
  );
}
