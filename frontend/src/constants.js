// Shared localStorage / sessionStorage key generators.
// Single source of truth — import from here, never hardcode strings elsewhere.

// Persists calculator inputs across a login redirect
export const CALC_STORAGE_KEY = (type) => `sm_calc_${type}`

// Per-user favourites — scoped by user ID so accounts don't share stars
export const FAVOURITES_KEY = (userId) => `sm_favourites_${userId}`

// Net worth read from the person's own spreadsheet, kept only if they ask for it.
export const SPREADSHEET_NET_WORTH_KEY = 'sm_spreadsheet_net_worth'

// Calculations a guest saves on a phone stay in this browser (storage/devicePlans.ts).
export const DEVICE_PLANS_KEY = 'sm_device_plans'

// The calculator opened last, offered again at the top of the phone start screen.
export const LAST_CALCULATOR_KEY = 'sm_last_calculator'

// Ticked steps of the "This month" page.
export const MONTH_STEPS_KEY = 'sm_month_steps'

// Set once a visitor closes the "add to home screen" hint
export const INSTALL_HINT_DISMISSED_KEY = 'sm_install_hint_dismissed'

// sessionStorage: when this tab last reloaded itself to pick up a new release
export const RELEASE_RELOAD_KEY = 'sm_release_reload'
