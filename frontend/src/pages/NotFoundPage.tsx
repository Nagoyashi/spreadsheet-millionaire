import { Link } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import MarketingFooter from '../marketing/MarketingFooter'
import MarketingNav from '../marketing/MarketingNav'

export default function NotFoundPage({ auth }: { auth: { isAuthenticated: boolean } }) {
  useDocumentTitle('Page not found — SpreadsheetMillionaire')

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <MarketingNav auth={auth} />
      <main className="flex-1 flex items-center justify-center px-6 py-20 text-center">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">This page doesn't exist</h1>
          <p className="mt-4 text-gray-600">The address may be wrong, or the page has moved.</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/app"
              className="inline-flex items-center min-h-[44px] px-5 rounded-[10px] bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
            >
              See the calculators
            </Link>
            <Link
              to="/"
              className="inline-flex items-center min-h-[44px] px-4 text-gray-600 hover:text-gray-900 transition"
            >
              Go to the homepage
            </Link>
          </div>
        </div>
      </main>
      <MarketingFooter />
    </div>
  )
}
