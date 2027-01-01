// Shown in place of an account page when we could not find out whether the visitor
// is signed in (offline, or the server is down). Sending them to the login form
// would wrongly suggest that they were signed out.
export default function NeedsConnection({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
      <div className="max-w-sm text-center">
        <h1 className="text-xl font-bold text-gray-900 mb-2">This page needs a connection</h1>
        <p className="text-sm text-gray-600 mb-6">
          We couldn't reach the server to load your account. The calculators and opening your own
          spreadsheet work without it.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[44px] rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 transition"
          >
            Try again
          </button>
          <a href="/app" className="px-4 py-3 text-sm text-gray-600 hover:text-gray-900">
            Calculators
          </a>
          <a
            href="/app/net-worth/spreadsheet"
            className="px-4 py-3 text-sm text-gray-600 hover:text-gray-900"
          >
            Open a spreadsheet
          </a>
        </div>
      </div>
    </div>
  )
}
