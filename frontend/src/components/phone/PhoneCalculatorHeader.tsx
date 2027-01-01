import { ChevronLeft, Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import Sheet from './Sheet'

const TOAST_MS = 5000

interface Props {
  label: string
  gradient: string
  explainer: { heading: string; body: string }
  /** Name of the saved calculation that is open, if any. */
  activeName: string | null
  saveStatus: 'saving' | 'saved' | 'error' | null
  saveError: string | null
  saveDisabled: boolean
  savedMessage: string
  onSave: () => void
  onSaveAsNew: () => void
}

// Header of every calculator on phones: back, title, explanation and save.
export default function PhoneCalculatorHeader({
  label,
  gradient,
  explainer,
  activeName,
  saveStatus,
  saveError,
  saveDisabled,
  savedMessage,
  onSave,
  onSaveAsNew,
}: Props) {
  const navigate = useNavigate()
  const { key } = useLocation()
  const [sheet, setSheet] = useState<'explainer' | 'save' | null>(null)
  const [savedToast, setSavedToast] = useState(false)

  // The save status clears after two seconds, which is too short to tap "View".
  useEffect(() => {
    if (saveStatus === 'saved') setSavedToast(true)
  }, [saveStatus])
  useEffect(() => {
    if (!savedToast) return
    const timer = setTimeout(() => setSavedToast(false), TOAST_MS)
    return () => clearTimeout(timer)
  }, [savedToast])

  const closeThen = (action: () => void) => () => {
    setSheet(null)
    action()
  }

  return (
    <>
      <header className={`lg:hidden sticky top-0 z-30 bg-linear-to-r ${gradient} text-white`}>
        <div className="bg-black/15 pt-[env(safe-area-inset-top)]">
          <div className="h-14 max-w-xl mx-auto pl-1 pr-3 flex items-center">
            <button
              type="button"
              // "default" means this is the first screen, so there is nothing to go back to.
              onClick={() => (key === 'default' ? navigate('/app') : navigate(-1))}
              aria-label="Back"
              className="w-11 h-11 shrink-0 flex items-center justify-center"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-[17px] leading-5 font-semibold">{label}</h1>
              {activeName && <p className="truncate text-[13px] leading-4">{activeName}</p>}
            </div>
            <button
              type="button"
              onClick={() => setSheet('explainer')}
              aria-label={explainer.heading}
              className="w-11 h-11 shrink-0 flex items-center justify-center"
            >
              <Info className="w-5 h-5" />
            </button>
            <button
              type="button"
              disabled={saveDisabled}
              onClick={() => (activeName ? setSheet('save') : onSave())}
              className="ml-auto shrink-0 h-9 px-4 rounded-lg bg-white text-gray-900 text-sm font-semibold disabled:opacity-60"
            >
              {saveStatus === 'saving' ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      </header>

      {sheet === 'explainer' && (
        <Sheet label={explainer.heading} onClose={() => setSheet(null)}>
          <h2 className="pt-1 text-lg font-bold">{explainer.heading}</h2>
          <p className="pb-2 text-base leading-relaxed text-gray-700">{explainer.body}</p>
          <button
            type="button"
            data-initial-focus
            onClick={() => setSheet(null)}
            className="h-12 rounded-lg bg-blue-600 text-white font-semibold"
          >
            Got it
          </button>
        </Sheet>
      )}

      {sheet === 'save' && (
        <Sheet label="Save" onClose={() => setSheet(null)}>
          <button
            type="button"
            data-initial-focus
            onClick={closeThen(onSave)}
            className="min-h-12 px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold"
          >
            Update “{activeName}”
          </button>
          <button
            type="button"
            onClick={closeThen(onSaveAsNew)}
            className="h-12 rounded-lg border border-gray-300 font-semibold"
          >
            Save as a new one
          </button>
        </Sheet>
      )}

      <div
        role="status"
        className="lg:hidden fixed z-40 inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] max-w-xl mx-auto"
      >
        {saveError ? (
          <p className="px-4 py-3.5 rounded-lg shadow-lg bg-red-700 text-white text-base">
            {saveError}
          </p>
        ) : (
          savedToast && (
            <p className="pl-4 pr-2 min-h-13 rounded-lg shadow-lg bg-gray-900 text-white text-base flex items-center justify-between">
              {savedMessage}
              <Link
                to="/app/you"
                className="min-h-11 px-3 flex items-center font-semibold text-blue-300"
              >
                View
              </Link>
            </p>
          )
        )}
      </div>
    </>
  )
}
