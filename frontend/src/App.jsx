import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useParams, useLocation } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import { authApi } from './api/authApi'
import MarketingLandingPage from './pages/MarketingLandingPage'
import MarketingComingSoonPage from './pages/MarketingComingSoonPage'
import GuidePage from './pages/GuidePage'
import ComparisonPage from './pages/ComparisonPage'
import EtfsStocksPage from './pages/EtfsStocksPage'
import SuperadminPreview from './marketing/SuperadminPreview'
import PrivacyPage from './pages/PrivacyPage'
import TermsPage from './pages/TermsPage'
import ImprintPage from './pages/ImprintPage'
import LandingPage from './pages/LandingPage'
import CalculatorPage from './pages/CalculatorPage'
import ComingSoonPage from './pages/ComingSoonPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import SettingsPage from './pages/SettingsPage'
import WealthPage from './pages/WealthPage'
import SpreadsheetNetWorthPage from './pages/SpreadsheetNetWorthPage'
import IncomeExpensePage from './pages/IncomeExpensePage'
import AdminPage from './pages/admin/AdminPage'
import ErrorBoundary from './components/ErrorBoundary'
import { usePublishedState } from './calculators/usePublished'

// Authenticated users hitting a guest-only door (login/register) bounce into the
// app, not the marketing page — they're already past the front door.
function RequireGuest({ isAuthenticated, children }) {
  if (isAuthenticated) return <Navigate to="/app" replace />
  return children
}

function RequireAuth({ isAuthenticated, children }) {
  // Capture the actual path so login can bounce the user back where they were
  // headed (settings, the net-worth tracker, …), not a hardcoded destination.
  const location = useLocation()
  if (!isAuthenticated) {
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

export default function App() {
  const auth = useAuth()
  const { types: publishedTypes, ready: publishedReady } = usePublishedState()
  const [csrfReady, setCsrfReady] = useState(false)

  // Fetch CSRF token on mount and wait for it before rendering.
  // This guarantees the token is in memory before any form submission.
  // Runs in parallel with useAuth's getStatus() call — both resolve
  // before anything renders, keeping startup time minimal.
  useEffect(() => {
    authApi.fetchCsrfToken().finally(() => setCsrfReady(true))
  }, [])

  // Block rendering until auth status, CSRF token, AND the runtime publish set
  // are ready. Gating on publishedReady means the route guards never act on the
  // optimistic default set (which omits anything published beyond the build-time
  // defaults), so a published tracker/calculator is reachable on direct load.
  if (auth.loading || !csrfReady || !publishedReady) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center">
        <span className="font-mono text-stone-500 text-sm tracking-widest animate-pulse">
          LOADING
        </span>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <ErrorBoundary>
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
          <Route path="/app/coming-soon/:slug" element={<ComingSoonPage />} />
          <Route
            path="/app/net-worth"
            element={
              // Runtime publish: reachable only when an admin has published the
              // tracker (DB-backed, via /admin Overview); otherwise fall back to its
              // "coming soon" teaser. Replaces the old build-time flag. See
              // trackers.js / DECISIONS.md § "Runtime publish state".
              // Without an account, the same address reads net worth from the
              // person's own spreadsheet instead of asking them to sign in.
              !publishedTypes.includes('net-worth') ? (
                <Navigate to="/app/coming-soon/net-worth" replace />
              ) : auth.isAuthenticated ? (
                <WealthPage auth={auth} />
              ) : (
                <SpreadsheetNetWorthPage auth={auth} />
              )
            }
          />
          <Route
            path="/app/net-worth/spreadsheet"
            element={
              publishedTypes.includes('net-worth') ? (
                <SpreadsheetNetWorthPage auth={auth} />
              ) : (
                <Navigate to="/app/coming-soon/net-worth" replace />
              )
            }
          />
          <Route
            path="/app/income-expenses"
            element={
              // Runtime publish like Net Worth — teaser fallback until published.
              publishedTypes.includes('income-expenses') ? (
                <RequireAuth isAuthenticated={auth.isAuthenticated}>
                  <IncomeExpensePage auth={auth} />
                </RequireAuth>
              ) : (
                <Navigate to="/app/coming-soon/income-expenses" replace />
              )
            }
          />
          <Route
            path="/app/settings"
            element={
              <RequireAuth isAuthenticated={auth.isAuthenticated}>
                <SettingsPage auth={auth} />
              </RequireAuth>
            }
          />

          {/* ── Internal admin portal — admin-only, invisible to everyone else ── */}
          <Route
            path="/admin"
            element={
              <RequireAdmin user={auth.user}>
                <AdminPage auth={auth} />
              </RequireAdmin>
            }
          />

          {/* ── Redirects from the old top-level app paths (param-preserving) ─── */}
          <Route path="/calculator/:type" element={<RedirectCalculator />} />
          <Route path="/coming-soon/:slug" element={<RedirectComingSoon />} />
          <Route path="/settings" element={<Navigate to="/app/settings" replace />} />

          {/* ── Shared auth doors — top-level, reachable from marketing and app ─ */}
          <Route
            path="/login"
            element={
              <RequireGuest isAuthenticated={auth.isAuthenticated}>
                <LoginPage auth={auth} />
              </RequireGuest>
            }
          />
          <Route
            path="/register"
            element={
              <RequireGuest isAuthenticated={auth.isAuthenticated}>
                <RegisterPage auth={auth} />
              </RequireGuest>
            }
          />

          {/* Password reset — public; reachable while logged out via the email link */}
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  )
}
