// Full-page placeholder while a page chunk downloads or the session resolves.
export default function LoadingScreen() {
  return (
    <div
      role="status"
      className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400 text-sm animate-pulse"
    >
      Loading…
    </div>
  )
}
