import { Lock } from 'lucide-react'
import { Link } from 'react-router'
import AppShell from '../components/AppShell'
import TrackerTopBar from '../components/phone/TrackerTopBar'
import AccountList from '../components/spreadsheet/AccountList'
import NetWorthResult from '../components/spreadsheet/NetWorthResult'
import OpenSpreadsheet from '../components/spreadsheet/OpenSpreadsheet'
import SheetPreview from '../components/spreadsheet/SheetPreview'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { pageTitle } from '../pageMeta'
import { useSpreadsheetNetWorth } from '../hooks/useSpreadsheetNetWorth'
import type { Auth } from '../types'

interface Props {
  auth: Auth
}

const TRACKER_PATH = '/app/net-worth'
const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { dateStyle: 'long' })

// Net worth from the person's own spreadsheet. Open to everyone, no account.
// The file is read in the browser and never sent anywhere; see DECISIONS.md
// § "Net worth from a spreadsheet".
export default function SpreadsheetNetWorthPage({ auth }: Props) {
  useDocumentTitle(pageTitle('/app/net-worth/spreadsheet'))
  const nw = useSpreadsheetNetWorth()
  const { reading, source, isExample, problem } = nw

  return (
    <AppShell auth={auth}>
      <TrackerTopBar />

      <main className="w-full p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Net worth from your own spreadsheet
          </h1>
          <p className="text-gray-600 mt-1 max-w-2xl">
            Keep tracking in Excel or Google Sheets. Open the file here to see where you stand.
          </p>
          <p className="mt-2 mb-5 flex items-start gap-2 text-sm text-gray-600">
            <Lock className="w-4 h-4 mt-0.5 shrink-0" />
            The file is read on this device and isn't uploaded. No account needed.
          </p>
          <OpenSpreadsheet
            compact={!!reading && !isExample}
            onFile={nw.openFile}
            onPaste={nw.openPasted}
            onExample={reading ? undefined : nw.openExample}
          />
        </div>

        {problem && (
          <div
            role="alert"
            className="bg-amber-50 border border-amber-300 text-amber-900 px-4 py-3 rounded-lg text-sm"
          >
            <p className="font-semibold">{problem.title}</p>
            <p className="mt-1">{problem.detail}</p>
          </div>
        )}

        {reading && (
          <>
            {isExample ? (
              <p className="bg-blue-50 text-blue-900 px-4 py-3 rounded-lg text-sm">
                These are made-up numbers. Open your own spreadsheet to replace them.
              </p>
            ) : (
              <div className="bg-white rounded-lg shadow-md px-5 py-3 text-sm text-gray-700">
                <label className="flex items-center gap-3 min-h-[44px]">
                  <input
                    type="checkbox"
                    className="w-5 h-5 shrink-0"
                    checked={nw.remember}
                    onChange={(e) => nw.setRemember(e.target.checked)}
                  />
                  <span>
                    Remember this on this device. Anyone using this browser can see it, and the
                    browser may clear it, so keep your file.
                  </span>
                </label>
                {nw.storageFailed && (
                  <p role="alert" className="text-amber-800 pb-2">
                    This browser didn't allow saving. Open your file again next time.
                  </p>
                )}
                <p className="flex flex-wrap items-center gap-x-4 text-gray-500">
                  {nw.savedOn && <span>From the file you opened on {longDate(nw.savedOn)}.</span>}
                  <button
                    type="button"
                    onClick={nw.close}
                    className="min-h-[44px] text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Close and forget these numbers
                  </button>
                </p>
              </div>
            )}

            <NetWorthResult reading={reading} />
            {source && (
              <SheetPreview
                source={source}
                accounts={reading.accounts}
                onChooseSheet={nw.chooseSheet}
              />
            )}
            <AccountList
              reading={reading}
              readOnly={isExample}
              onCategory={nw.setCategory}
              onIncluded={nw.setIncluded}
              onCurrency={nw.setCurrency}
            />
          </>
        )}

        <p className="text-sm text-gray-600">
          {auth.isAuthenticated ? (
            <Link to={TRACKER_PATH} className="text-blue-600 hover:text-blue-700 font-medium">
              Go to the tracker saved in your account
            </Link>
          ) : (
            <>
              Already track your net worth in an account?{' '}
              <Link
                to="/login"
                state={{ from: TRACKER_PATH }}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Sign in
              </Link>
            </>
          )}
        </p>
      </main>
    </AppShell>
  )
}
