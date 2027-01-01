import { Link } from 'react-router'
import AppShell from '../components/AppShell'
import AboutList from '../components/phone/AboutList'
import PhoneTopBar from '../components/phone/PhoneTopBar'
import PlanList, { type Plan } from '../components/phone/PlanList'
import UserFooter from '../components/UserFooter'
import { useCalculatorData } from '../hooks/useCalculatorData'
import { useDevicePlans } from '../hooks/useDevicePlans'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import InstallHint from '../pwa/InstallHint'
import type { Auth } from '../types'

// Saved calculations and the account, in one place. On phones this is the last
// tab. The desktop sidebar offers the same things next to each calculator.
export default function YouPage({ auth }: { auth: Auth }) {
  useDocumentTitle('You — SpreadsheetMillionaire')
  const device = useDevicePlans()
  const account = useCalculatorData(auth.isAuthenticated, null)
  const accountPlans: Plan[] = account.savedCalcs
  const isGuest = !auth.loading && !auth.isAuthenticated

  return (
    <AppShell auth={auth}>
      <PhoneTopBar title="You" />
      <main className="w-full max-w-xl mx-auto px-4 pb-6 lg:p-6 space-y-6">
        <h1 className="hidden lg:block text-2xl font-bold text-gray-800">
          Your saved calculations
        </h1>

        {auth.isAuthenticated && (
          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-800">In your account</h2>
            {account.error && (
              <p role="alert" className="text-base text-red-700">
                {account.error}
              </p>
            )}
            {accountPlans.length > 0 ? (
              <PlanList
                plans={accountPlans}
                onRename={(id, name) => account.updateCalc(id, { name })}
                onDelete={account.deleteCalc}
              />
            ) : (
              !account.error && (
                <p className="text-base text-gray-600">
                  {account.loading ? 'Loading…' : 'Nothing saved yet.'}
                </p>
              )
            )}
          </section>
        )}

        {(isGuest || device.savedCalcs.length > 0) && (
          <section className="space-y-2">
            <h2 className="text-base font-bold text-gray-800">On this device</h2>
            {device.savedCalcs.length > 0 ? (
              <>
                <PlanList
                  plans={device.savedCalcs}
                  onRename={(id, name) => device.updateCalc(String(id), { name })}
                  onDelete={(id) => device.deleteCalc(String(id))}
                />
                <p className="text-sm text-gray-600">
                  Only stored in this browser. Clearing its data removes them.
                </p>
              </>
            ) : (
              <p className="text-base text-gray-600">
                Nothing saved yet. Open a calculator on your phone and tap Save. You don't need an
                account.
              </p>
            )}
          </section>
        )}

        {auth.unknown && (
          <p className="text-base text-gray-600">
            Your account can't be reached right now. What you save in it shows up here once you are
            online again.
          </p>
        )}

        {isGuest && !auth.unknown && (
          <section className="bg-white rounded-2xl p-5">
            <h2 className="text-lg font-bold text-gray-800">Use it on more than one device</h2>
            <p className="mt-1 text-base text-gray-600">
              With a free account you can open your saved calculations anywhere.
            </p>
            <div className="mt-4 flex gap-3">
              <Link
                to="/register"
                className="flex-1 pressable h-12 rounded-xl bg-blue-600 text-white font-semibold flex items-center justify-center"
              >
                Create account
              </Link>
              <Link
                to="/login"
                className="flex-1 pressable h-12 rounded-xl border border-gray-300 text-gray-800 font-semibold flex items-center justify-center"
              >
                Sign in
              </Link>
            </div>
          </section>
        )}

        {auth.isAuthenticated && (
          <section className="lg:hidden bg-white rounded-2xl p-4">
            <UserFooter auth={auth} variant="roomy" />
          </section>
        )}

        <div className="lg:hidden">
          <InstallHint />
          <AboutList />
        </div>
      </main>
    </AppShell>
  )
}
