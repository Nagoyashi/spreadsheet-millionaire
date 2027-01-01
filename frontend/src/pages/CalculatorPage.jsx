import { useState, useEffect, useRef, useCallback, useMemo, Suspense } from 'react'
import { useLocation, useParams, useNavigate, Navigate } from 'react-router'
import { useCalculatorData } from '../hooks/useCalculatorData'
import { useDevicePlans } from '../hooks/useDevicePlans'
import { useIsPhone } from '../hooks/useIsPhone'
import { useSave } from '../hooks/useSave'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useHydrated } from '../hooks/useHydrated'
import { calculatorTitle, SITE_NAME } from '../pageMeta'
import { CALC_MAP } from '../calculators/registry'
import { usePublishedState } from '../calculators/usePublished'
import { CALC_STORAGE_KEY } from '../constants'
import { setLastCalculator } from '../storage/lastCalculator'
import LoadingScreen from '../components/LoadingScreen'
import AppShell from '../components/AppShell'
import SavedCalculationsSidebar from '../components/SavedCalculationsSidebar'
import CalculatorHeader from '../components/CalculatorHeader'
import PhoneCalculatorHeader from '../components/phone/PhoneCalculatorHeader'
import CalculatorExplainer from '../components/CalculatorExplainer'
import CalculatorSkeleton from '../components/ui/CalculatorSkeleton'
import SaveNameModal from '../components/ui/SaveNameModal'

// Orchestrates the calculator experience: routing guard, data fetch,
// save coordination, sidebar state. Header + skeleton are extracted.
// The pedagogical "What is X?" explainer is rendered above the Suspense
// boundary so it's visible immediately on first load (before the lazy
// calculator chunk arrives).

export default function CalculatorPage({ auth }) {
  const { type } = useParams()
  const navigate = useNavigate()

  // A type that is unknown OR exists but is unpublished redirects to the landing
  // page — but the redirect is returned only AFTER every hook below has run (see
  // the guard further down), so the hook order is identical on every render
  // (React's rules-of-hooks). The published set can now include TRACKER slugs
  // (e.g. 'net-worth'), which are NOT calculators — so a type only counts as
  // published-here when it's a real calculator (CALC_MAP[type]) AND in the set.
  // Otherwise a published tracker slug at /app/calculator/net-worth would slip
  // past the guard and render with an undefined component. CALC_MAP still holds
  // all 12 calculators so saved rows for unpublished types remain loadable.
  const { types: publishedTypes, ready: publishedReady } = usePublishedState()
  const calc = CALC_MAP[type]
  const isPublished = !!calc && publishedTypes.includes(type)
  const {
    component: CalcComponent,
    label,
    Icon,
    color,
    gradient,
    explainer,
    phoneLayout,
  } = calc ?? {}

  useDocumentTitle(calc ? calculatorTitle(calc) : SITE_NAME)

  // The page renders before the session resolves; until then "Save" is disabled
  // (below) so a signed-in user is never sent to the login page by mistake.
  const isGuest = !auth.loading && !auth.isAuthenticated
  const isPhone = useIsPhone()

  // A guest on a phone saves on the device. Everyone else saves to the account.
  const savesOnDevice = isGuest && isPhone
  const accountPlans = useCalculatorData(auth.isAuthenticated, type)
  const devicePlans = useDevicePlans(type)
  const {
    savedCalcs,
    loading: calcsLoading,
    error: calcsError,
    saveCalc,
    updateCalc,
    deleteCalc,
  } = savesOnDevice ? devicePlans : accountPlans

  const [initialData, setInitialData] = useState(null)
  const currentDataRef = useRef({})

  // Restore inputs saved to sessionStorage before an auth redirect
  useEffect(() => {
    const stored = sessionStorage.getItem(CALC_STORAGE_KEY(type))
    if (stored) {
      try {
        setInitialData(JSON.parse(stored))
      } catch {
        /* ignore malformed stored payload */
      }
      sessionStorage.removeItem(CALC_STORAGE_KEY(type))
    }
  }, [type])

  const {
    activeSavedCalcId,
    saveStatus,
    saveError,
    isSaving,
    showNameModal,
    handleSaveClick,
    handleNameConfirm,
    handleNameCancel,
    handleLoad,
    handleDelete,
    handleNew,
    handleSaveAsNew,
  } = useSave({
    type,
    auth,
    saveCalc,
    navigate,
    currentDataRef,
    onLoad: (calc) => {
      setInitialData(calc.data)
    },
    guestSaveName: savesOnDevice ? deviceSaveName(label) : null,
  })

  useEffect(() => {
    if (isPublished) setLastCalculator(type)
  }, [isPublished, type])

  // A record on the device can't be updated in the account, or the other way
  // round, so let go of it when the place to save changes (e.g. back online).
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when savesOnDevice changes
  useEffect(() => handleNew(), [savesOnDevice, handleNew])

  // Opened from the "You" page: load that saved calculation once it is there.
  const planId = useLocation().state?.planId
  const openedPlanRef = useRef(null)
  useEffect(() => {
    if (!planId || auth.loading || openedPlanRef.current === planId) return
    const plan = savedCalcs.find((c) => c.id === planId)
    // Signed in, but the plan is on the device: fill in its numbers only, so
    // saving makes a copy in the account.
    const onDevice = devicePlans.savedCalcs.find((c) => c.id === planId)
    if (!plan && !onDevice) return
    openedPlanRef.current = planId
    if (plan) handleLoad(plan)
    else setInitialData(onDevice.data)
  }, [planId, auth.loading, savedCalcs, devicePlans.savedCalcs, handleLoad])

  const handleDeleteCalc = useCallback(
    async (id) => {
      await deleteCalc(id)
      handleDelete(id)
      if (activeSavedCalcId === id) setInitialData(null)
    },
    [deleteCalc, handleDelete, activeSavedCalcId]
  )

  const handleDataChange = useCallback((data) => {
    currentDataRef.current = data
  }, [])

  const activeCalc = savedCalcs.find((c) => c.id === activeSavedCalcId)

  const saveLabel = isGuest ? 'Save (sign in)' : activeSavedCalcId ? 'Update' : 'Save'

  // The numbers depend on today's date and the browser's number format, so the
  // prerendered page has the heading and explainer, with a skeleton in their place.
  const hydrated = useHydrated()
  const calculator = useMemo(
    () =>
      CalcComponent ? (
        <CalcComponent
          initialData={initialData}
          onDataChange={handleDataChange}
          gradient={gradient}
        />
      ) : null,
    [CalcComponent, initialData, handleDataChange, gradient]
  )

  // Every hook above runs unconditionally; only now is it safe to bail out for an
  // unknown/unpublished type without changing hook order between renders.
  // A real calculator missing from the build-time default may still be published
  // at runtime, so wait for the fetched set before turning the visitor away.
  if (!isPublished && calc && !publishedReady) return <LoadingScreen />
  if (!isPublished) return <Navigate to="/app" replace />

  // Saved-calcs slot for the desktop sidebar (authenticated only).
  const savedCalcsSlot = auth.isAuthenticated ? (
    <SavedCalculationsSidebar
      savedCalcs={savedCalcs}
      loading={calcsLoading}
      error={calcsError}
      activeSavedCalcId={activeSavedCalcId}
      onLoad={handleLoad}
      onDeselect={handleNew} // click active record in sidebar = detach
      onRename={(id, name) => updateCalc(id, { name })}
      onDelete={handleDeleteCalc}
    />
  ) : null

  const activeCalcName = activeCalc?.name ?? null
  return (
    <AppShell auth={auth} sidebar={savedCalcsSlot} bottomNav={false}>
      {isPhone ? (
        <PhoneCalculatorHeader
          label={label}
          gradient={gradient}
          explainer={explainer}
          activeName={activeCalcName}
          saveStatus={saveStatus}
          saveError={saveError}
          saveDisabled={isSaving || auth.loading}
          savedMessage={savesOnDevice ? 'Saved on this phone' : 'Saved to your account'}
          onSave={handleSaveClick}
          onSaveAsNew={handleSaveAsNew}
        />
      ) : (
        <CalculatorHeader
          Icon={Icon}
          iconColor={color}
          label={label}
          activeCalcName={activeCalcName}
          saveStatus={saveStatus}
          saveError={saveError}
          saveLabel={saveLabel}
          isSaving={isSaving || auth.loading}
          onSaveClick={handleSaveClick}
          onNewClick={handleNew}
        />
      )}

      <main className="flex-1 lg:overflow-y-auto lg:p-6">
        {/* On phones a calculator fills the width, so its result reaches both edges. */}
        <div className="lg:max-w-5xl lg:mx-auto lg:space-y-6">
          {!isPhone && (
            <CalculatorExplainer Icon={Icon} gradient={gradient} explainer={explainer} />
          )}
          <Suspense fallback={<CalculatorSkeleton />}>
            {hydrated ? calculator : <CalculatorSkeleton />}
          </Suspense>
        </div>
      </main>

      {showNameModal && <SaveNameModal onConfirm={handleNameConfirm} onCancel={handleNameCancel} />}
    </AppShell>
  )
}

// Saving on the phone asks for no name. It can be changed on the "You" page.
function deviceSaveName(label) {
  const day = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  return `${label}, ${day}`
}
