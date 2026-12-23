import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { CustomCursor } from './components/ui/CustomCursor';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { LoadingSkeletonGrid } from './components/ui/LoadingSkeleton';

// Lazy-loaded routes for optimal bundle splitting
const LandingPage = lazy(() => import('./pages/LandingPage'));
const ExplorePage = lazy(() => import('./pages/ExplorePage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ReportLostPage = lazy(() => import('./pages/ReportLostPage'));
const ReportFoundPage = lazy(() => import('./pages/ReportFoundPage'));
const ItemDetailsPage = lazy(() => import('./pages/ItemDetailsPage'));
const MatchesPage = lazy(() => import('./pages/MatchesPage'));
const ClaimsPage = lazy(() => import('./pages/ClaimsPage'));
const ClaimDetailsPage = lazy(() => import('./pages/ClaimDetailsPage'));
const MyPostsPage = lazy(() => import('./pages/MyPostsPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const HowItWorksPage = lazy(() => import('./pages/HowItWorksPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <LoadingSkeletonGrid count={3} />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <AppDataProvider>
          <BrowserRouter>
            <ScrollToTop />
            <div className="flex min-h-screen flex-col bg-[#F7F8F6] pb-16 text-[#17212B] md:pb-0">
              <Navbar />
              <main className="flex-1">
                <Suspense fallback={<RouteFallback />}>
                  <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/explore" element={<ExplorePage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/items/:id" element={<ItemDetailsPage />} />
                    <Route path="/how-it-works" element={<HowItWorksPage />} />
                    <Route path="/privacy" element={<PrivacyPage />} />

                    <Route
                      path="/dashboard"
                      element={
                        <ProtectedRoute>
                          <DashboardPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/report/lost"
                      element={
                        <ProtectedRoute>
                          <ReportLostPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/report/found"
                      element={
                        <ProtectedRoute>
                          <ReportFoundPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/matches"
                      element={
                        <ProtectedRoute>
                          <MatchesPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/claims"
                      element={
                        <ProtectedRoute>
                          <ClaimsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/claims/:id"
                      element={
                        <ProtectedRoute>
                          <ClaimDetailsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/my-posts"
                      element={
                        <ProtectedRoute>
                          <MyPostsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/notifications"
                      element={
                        <ProtectedRoute>
                          <NotificationsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute>
                          <ProfilePage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute>
                          <AdminDashboardPage />
                        </ProtectedRoute>
                      }
                    />

                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Suspense>
              </main>
              <Footer />
              <MobileBottomNav />
            </div>
            <CustomCursor />
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: '#FFFFFF',
                  border: '1px solid #DCE2E6',
                  color: '#17212B',
                  fontFamily: 'Inter, system-ui, sans-serif',
                  fontSize: '13px',
                },
              }}
            />
          </BrowserRouter>
        </AppDataProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
