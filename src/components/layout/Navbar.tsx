import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { getInitials } from '../../utils/matching';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { notifications } = useAppData();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const unreadCount = user
    ? notifications.filter((n) => !n.read && (n.userId === user.id || n.userId === 'all')).length
    : 0;

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const navLinks = isAuthenticated
    ? [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/explore', label: 'Explore' },
        { to: '/matches', label: 'Matches' },
        { to: '/claims', label: 'Claims' },
        { to: '/my-posts', label: 'My Reports' },
      ]
    : [
        { to: '/explore', label: 'Explore' },
        { to: '/how-it-works', label: 'How It Works' },
        { to: '/privacy', label: 'About' },
      ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE2E6] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single clean wordmark */}
        <Link
          to="/"
          className="font-display text-lg font-bold tracking-tight text-[#17212B] whitespace-nowrap shrink-0"
        >
          ITER <span className="text-[#2457A7]">FindIt</span>
        </Link>

        {/* Zone 2: Clean single-line text links */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-6"
        >
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                isActive(link.to)
                  ? 'text-[#17212B] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#2457A7]'
                  : 'text-[#66717D] hover:text-[#17212B]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Primary action / account control */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          {isAuthenticated && user ? (
            <>
              <Link
                to="/notifications"
                className="text-sm font-medium text-[#66717D] hover:text-[#17212B] whitespace-nowrap shrink-0"
              >
                Alerts{unreadCount > 0 ? ` (${unreadCount})` : ''}
              </Link>
              <Link
                to="/profile"
                aria-label={`Open profile for ${user.name}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE2E6] bg-[#EDF2FA] font-display text-xs font-semibold text-[#2457A7] transition-colors hover:border-[#2457A7]"
              >
                {getInitials(user.name)}
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-[#525E69] hover:text-[#17212B] whitespace-nowrap shrink-0"
              >
                Login
              </Link>
              <Link to="/register" className="btn-primary !px-4 !py-2">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE2E6] text-[#17212B] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Accessible mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-[#DCE2E6] bg-white md:hidden"
          >
            <nav aria-label="Mobile navigation" className="space-y-1 px-4 py-4">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive(link.to)
                      ? 'bg-[#EDF2FA] text-[#2457A7]'
                      : 'text-[#17212B] hover:bg-[#F3F5F7]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              <div className="my-3 border-t border-[#EDF0F2]" />

              {isAuthenticated && user ? (
                <div className="space-y-1">
                  <Link
                    to="/report/lost"
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#C84A42] hover:bg-[#FBECEB]"
                  >
                    Report Lost Item
                  </Link>
                  <Link
                    to="/report/found"
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#27866A] hover:bg-[#E9F4F0]"
                  >
                    Report Found Item
                  </Link>
                  <Link
                    to="/notifications"
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#17212B] hover:bg-[#F3F5F7]"
                  >
                    Notifications{unreadCount > 0 ? ` (${unreadCount})` : ''}
                  </Link>
                  <Link
                    to="/profile"
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#17212B] hover:bg-[#F3F5F7]"
                  >
                    Profile ({user.name})
                  </Link>
                  <Link
                    to="/admin"
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#66717D] hover:bg-[#F3F5F7]"
                  >
                    Admin Prototype
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#525E69] hover:bg-[#F3F5F7]"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2 pt-1">
                  <Link to="/login" className="btn-secondary w-full">
                    Login
                  </Link>
                  <Link to="/register" className="btn-primary w-full">
                    Get Started
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
