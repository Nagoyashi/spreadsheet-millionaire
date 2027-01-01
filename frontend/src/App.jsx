import { useState, useEffect, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useParams, useLocation } from 'react-router'
import { useAuth } from './hooks/useAuth'
import { authApi } from './api/authApi'
import MarketingLandingPage from './pages/MarketingLandingPage'
import SuperadminPreview from './marketing/SuperadminPreview'
import LoadingScreen from './components/LoadingScreen'
import NeedsConnection from './components/NeedsConnection'
import CanonicalLink from './components/CanonicalLink'
import AppSupport from './pwa/AppSupport'
import ErrorBoundary from './components/ErrorBoundary'
import { usePublishedState } from './calculators/usePublished'

// Every page except the landing page is its own chunk, so a visitor only
// downloads what they open (the trackers, charts, and admin portal are the heavy
// ones). The landing page stays in the main bundle: it is the usual first paint.
const MarketingComingSoonPage = lazy(() => import('./pages/MarketingComingSoonPage'))
const GuidePage = lazy(() => import('./pages/GuidePage'))
const ComparisonPage = lazy(() => import('./pages/ComparisonPage'))
const EtfsStocksPage = lazy(() => import('./pages/EtfsStocksPage'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'))
const TermsPage = lazy(() => import('./pages/TermsPage'))
const ImprintPage = lazy(() => import('./pages/ImprintPage'))
const LandingPage = lazy(() => import('./pages/LandingPage'))
const CalculatorPage = lazy(() => import('./pages/CalculatorPage'))
const ComingSoonPage = lazy(() => import('./pages/ComingSoonPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const WealthPage = lazy(() => import('./pages/WealthPage'))
const SpreadsheetNetWorthPage = lazy(() => import('./pages/SpreadsheetNetWorthPage'))
const IncomeExpensePage = lazy(() => import('./pages/IncomeExpensePage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const ThisMonthPage = lazy(() => import('./pages/ThisMonthPage'))
const YouPage = lazy(() => import('./pages/YouPage'))
const AdminPage = lazy(() => import('./pages/admin/AdminPage'))

// Authenticated users hitting a guest-only door (login/register) bounce into the
// app, not the marketing page — they're already past the front door.
function RequireGuest({ isAuthenticated, children }) {
  if (isAuthenticated) return <Navigate to="/app" replace />
  return children
}

function RequireAuth({ auth, children }) {
  // Capture the actual path so login can bounce the user back where they were
  // headed (settings, the net-worth tracker, …), not a hardcoded destination.
  const location = useLocation()
  if (auth.unknown) return <NeedsConnection onRetry={auth.refresh} />
  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return children
}

// Admin-only gate for /admin. Non-admins (anonymous OR a normal logged-in user)
// are redirected to the homepage — the portal stays invisible, mirroring the
// server's 404 posture (admin_required). Admin status comes from the session
// user's is_admin flag (auth/status), which the backend keeps as the one source.
function RequireAdmin({ user, children }) {
  if (!user?.is_admin) return <Navigate to="/" replace />
  return children
}

// Param-preserving redirects from the pre-Phase-6 top-level paths to their new
// homes under /app. <Navigate> does not substitute route params on its own, so
// these tiny wrappers read the param and rebuild the target. Existing links and
// staging bookmarks (/calculator/fire, /coming-soon/net-worth) keep working.
function RedirectCalculator() {
  const { type } = useParams()
  return <Navigate to={`/app/calculator/${type}`} replace />
}

function RedirectComingSoon() {
  const { slug } = useParams()
  return <Navigate to={`/app/coming-soon/${slug}`} replace />
}

/**
 * The router is replaced only when public pages are rendered at build time (prerender.tsx).
 * @param {{ router?: import('react').ComponentType<any>, routerProps?: object }} props
 */
export default function App({ router: Router = BrowserRouter, routerProps }) {
  const auth = useAuth()
  const { types: publishedTypes, ready: publishedReady } = usePublishedState()
  const [csrfReady, setCsrfReady] = useState(false)

  // Fetch the CSRF token on mount, in parallel with useAuth's getStatus() call.
  useEffect(() => {
    authApi.fetchCsrfToken().finally(() => setCsrfReady(true))
  }, [])

  // Only routes that depend on the session wait for the backend. Public pages
  // (marketing, legal, the calculator grid, calculators) render immediately, so
  // a slow or sleeping backend never blanks them.
  const sessionReady = !auth.loading && csrfReady
  const withSession = (element) => (sessionReady ? element : <LoadingScreen />)

  // Trackers also need the real publish set: acting on the build-time default
  // would strand a freshly published tracker on direct navigation.
  // `guestPage` is what a visitor without an account gets instead of the login.
  const trackerRoute = (slug, page, guestPage) => {
    if (!sessionReady || !publishedReady) return <LoadingScreen />
    if (!publishedTypes.includes(slug)) return <Navigate to={`/app/coming-soon/${slug}`} replace />
    if (guestPage && !auth.isAuthenticated && !auth.unknown) return guestPage
    return <RequireAuth auth={auth}>{page}</RequireAuth>
  }

  // Needs no account and no answer about the session, so it also works offline.
  const spreadsheetRoute = () => {
    if (!publishedTypes.includes('net-worth')) {
      if (!publishedReady) return <LoadingScreen />
      return <Navigate to="/app/coming-soon/net-worth" replace />
    }
    return <SpreadsheetNetWorthPage auth={auth} />
  }

  return (
    <Router {...routerProps}>
      <CanonicalLink />
      <AppSupport />
      <ErrorBoundary>
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            {/* ── Public marketing surface ─────────────────────────────────────── */}
            <Route path="/" element={<MarketingLandingPage auth={auth} />} />
            <Route path="/privacy" element={<PrivacyPage auth={auth} />} />
            <Route path="/terms" element={<TermsPage auth={auth} />} />
            <Route path="/imprint" element={<ImprintPage auth={auth} />} />

            {/* Marketing sections — Beta "coming soon" for the public; superadmins
            see the new draft pages via SuperadminPreview (a UI-only content
            preview — no backend data involved; see SuperadminPreview.jsx).
            When a surface ships publicly, unwrap its route here. */}
            <Route
              path="/guide"
              element={
                <SuperadminPreview
                  auth={auth}
                  preview={<GuidePage auth={auth} />}
                  fallback={
                    <MarketingComingSoonPage
                      auth={auth}
                      title="Guide"
                      blurb="Our resource center — in-depth guides and articles on FIRE, investing, debt, and building wealth — is on the way. Until then, jump straight into the calculators."
                    />
                  }
                />
              }
            />
            <Route
              path="/comparison"
              element={
                <SuperadminPreview
                  auth={auth}
                  preview={<ComparisonPage auth={auth} />}
                  fallback={
                    <MarketingComingSoonPage
                      auth={auth}
                      title="Comparison"
                      blurb="Side-by-side comparisons of brokers, accounts, and savings products — so you can pick the right one with confidence — are coming soon."
                    />
                  }
                />
              }
            />
            <Route
              path="/etfs-stocks"
              element={
                <SuperadminPreview
                  auth={auth}
                  preview={<EtfsStocksPage auth={auth} />}
                  fallback={
                    <MarketingComingSoonPage
                      auth={auth}
                      title="ETFs and Stocks"
                      blurb="A real-time, categorized search of ETFs and stocks is in the works — explore and compare holdings in one place. Coming soon."
                    />
                  }
                />
              }
            />

            {/* ── The app, namespaced under /app ───────────────────────────────── */}
            <Route path="/app" element={<LandingPage auth={auth} />} />
            <Route path="/app/calculator/:type" element={<CalculatorPage auth={auth} />} />
            <Route path="/app/this-month" element={<ThisMonthPage auth={auth} />} />
            <Route path="/app/you" element={<YouPage auth={auth} />} />
            <Route path="/app/coming-soon/:slug" element={<ComingSoonPage />} />
            <Route
              path="/app/net-worth"
              element={trackerRoute(
                'net-worth',
                <WealthPage auth={auth} />,
                <SpreadsheetNetWorthPage auth={auth} />
              )}
            />
            <Route path="/app/net-worth/spreadsheet" element={spreadsheetRoute()} />
            <Route
              path="/app/income-expenses"
              element={trackerRoute('income-expenses', <IncomeExpensePage auth={auth} />)}
            />
            <Route
              path="/app/settings"
              element={withSession(
                <RequireAuth auth={auth}>
                  <SettingsPage auth={auth} />
                </RequireAuth>
              )}
            />

            {/* ── Internal admin portal — admin-only, invisible to everyone else ── */}
            <Route
              path="/admin"
              element={withSession(
                <RequireAdmin user={auth.user}>
                  <AdminPage auth={auth} />
                </RequireAdmin>
              )}
            />

            {/* ── Redirects from the old top-level app paths (param-preserving) ─── */}
            <Route path="/calculator/:type" element={<RedirectCalculator />} />
            <Route path="/coming-soon/:slug" element={<RedirectComingSoon />} />
            <Route path="/settings" element={<Navigate to="/app/settings" replace />} />

            {/* ── Shared auth doors — top-level, reachable from marketing and app ─ */}
            <Route
              path="/login"
              element={withSession(
                <RequireGuest isAuthenticated={auth.isAuthenticated}>
                  <LoginPage auth={auth} />
                </RequireGuest>
              )}
            />
            <Route
              path="/register"
              element={withSession(
                <RequireGuest isAuthenticated={auth.isAuthenticated}>
                  <RegisterPage auth={auth} />
                </RequireGuest>
              )}
            />

            {/* Password reset — public; reachable while logged out via the email link */}
            <Route path="/forgot-password" element={withSession(<ForgotPasswordPage />)} />
            <Route path="/reset-password/:token" element={withSession(<ResetPasswordPage />)} />

            <Route path="*" element={<NotFoundPage auth={auth} />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </Router>
  )
}
