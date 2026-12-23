import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, GitCompareArrows, Home, Plus, Search, User, CheckCircle2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';

export function MobileBottomNav() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [reportSheetOpen, setReportSheetOpen] = useState(false);

  useEffect(() => {
    setReportSheetOpen(false);
  }, [location.pathname]);

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <>
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#DCE2E6] bg-white/98 pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="grid h-[58px] grid-cols-5 items-center">
          <Link
            to="/"
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              isActive('/') ? 'text-[#2457A7]' : 'text-[#66717D]'
            }`}
          >
            <Home className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
            <span>Home</span>
          </Link>

          <Link
            to="/explore"
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              isActive('/explore') ? 'text-[#2457A7]' : 'text-[#66717D]'
            }`}
          >
            <Compass className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
            <span>Explore</span>
          </Link>

          <button
            type="button"
            onClick={() => setReportSheetOpen(true)}
            aria-expanded={reportSheetOpen}
            aria-label="Report lost or found item"
            className="flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[#2457A7]"
          >
            <span className="flex h-8 w-10 items-center justify-center rounded-lg bg-[#2457A7] text-white">
              <Plus className="h-4.5 w-4.5" strokeWidth={2.3} aria-hidden="true" />
            </span>
          </button>

          <Link
            to={isAuthenticated ? '/matches' : '/how-it-works'}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              isActive('/matches') || isActive('/how-it-works')
                ? 'text-[#2457A7]'
                : 'text-[#66717D]'
            }`}
          >
            <GitCompareArrows className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
            <span>{isAuthenticated ? 'Matches' : 'Guide'}</span>
          </Link>

          <Link
            to={isAuthenticated ? '/profile' : '/login'}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              isActive('/profile') || isActive('/login') || isActive('/dashboard')
                ? 'text-[#2457A7]'
                : 'text-[#66717D]'
            }`}
          >
            <User className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
            <span>{isAuthenticated ? 'Profile' : 'Login'}</span>
          </Link>
        </div>
      </nav>

      {/* Slide-up Report Action Sheet */}
      <AnimatePresence>
        {reportSheetOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Choose report type"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setReportSheetOpen(false)}
              className="absolute inset-0 bg-[#17212B]/40"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full rounded-t-2xl border-t border-[#DCE2E6] bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-[#17212B]">
                  Create a new report
                </h2>
                <button
                  type="button"
                  onClick={() => setReportSheetOpen(false)}
                  aria-label="Close report menu"
                  className="rounded-lg p-1.5 text-[#66717D] hover:bg-[#F0F3F5]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-2.5">
                <Link
                  to="/report/lost"
                  onClick={() => setReportSheetOpen(false)}
                  className="flex items-center gap-3.5 rounded-xl border border-[#DCE2E6] bg-[#FAFBFA] p-4 active:bg-[#FBECEB]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FBECEB] text-[#A93932]">
                    <Search className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-display text-sm font-semibold text-[#17212B]">
                      Report Lost Item
                    </span>
                    <span className="block text-xs text-[#66717D]">
                      Let students know what you misplaced on campus.
                    </span>
                  </span>
                </Link>

                <Link
                  to="/report/found"
                  onClick={() => setReportSheetOpen(false)}
                  className="flex items-center gap-3.5 rounded-xl border border-[#DCE2E6] bg-[#FAFBFA] p-4 active:bg-[#E9F4F0]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E9F4F0] text-[#1F6F57]">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-display text-sm font-semibold text-[#17212B]">
                      Report Found Item
                    </span>
                    <span className="block text-xs text-[#66717D]">
                      List something found with private ownership questions.
                    </span>
                  </span>
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
