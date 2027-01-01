import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { SPREADSHEET_NET_WORTH_KEY } from '../constants'
import SpreadsheetNetWorthPage from './SpreadsheetNetWorthPage'

const csv = (latest: number) =>
  new File([`Account,Nov 2025,Dec 2025\nBank,100,${latest}\nJar,10,20\n`], 'mine.csv')
const open = (file: File) =>
  userEvent.upload(screen.getByLabelText(/open (my spreadsheet|the updated file)/i), file)
const stored = () => JSON.parse(localStorage.getItem(SPREADSHEET_NET_WORTH_KEY) ?? 'null')
const show = () =>
  render(
    <MemoryRouter>
      <SpreadsheetNetWorthPage auth={{ isAuthenticated: false, loading: false, user: null }} />
    </MemoryRouter>
  )

beforeEach(() => localStorage.clear())
afterEach(() => vi.unstubAllGlobals())

it('shows net worth from a file without sending anything', async () => {
  const fetchSpy = vi.fn()
  vi.stubGlobal('fetch', fetchSpy)
  show()
  await open(csv(500))
  expect((await screen.findAllByText('€520'))[0]).toBeInTheDocument()
  expect(screen.getByText(/\+€410 since Nov 2025/)).toBeInTheDocument()
  // The sidebar asks which tools are published. Nothing else may leave the page.
  for (const [url, options] of fetchSpy.mock.calls) {
    expect(url).toBe('/api/calculators/published')
    expect(options.body).toBeUndefined()
  }
  expect(stored()).toBeNull() // nothing is kept unless asked for
})

it('remembers on request, keeps corrections for the next file, and forgets', async () => {
  const user = userEvent.setup()
  const first = show()
  await open(csv(500))
  await user.click(await screen.findByLabelText(/remember this on this device/i))
  await user.selectOptions(screen.getByLabelText('Type of Jar'), 'debt')
  await waitFor(() => expect(stored()).toMatchObject({ version: 1 }))
  first.unmount()

  show() // a later visit
  expect(screen.getByText('€480')).toBeInTheDocument()
  await open(csv(600))
  expect(await screen.findByText('€580')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: /close and forget/i }))
  expect(stored()).toBeNull()
  expect(screen.queryByText('€580')).not.toBeInTheDocument()
})

it('starts fresh when the remembered copy is damaged', () => {
  localStorage.setItem(SPREADSHEET_NET_WORTH_KEY, '{"version":1,"reading":{"dates":["x"]}}')
  show()
  expect(screen.getByLabelText(/open my spreadsheet/i)).toBeInTheDocument()
})

it('never stores the example and explains an unreadable file', async () => {
  const user = userEvent.setup()
  show()
  await user.click(screen.getByRole('button', { name: /example/i }))
  expect(screen.getByText(/made-up numbers/i)).toBeInTheDocument()
  expect(screen.queryByLabelText(/remember this/i)).not.toBeInTheDocument()
  expect(stored()).toBeNull()

  await open(new File([new Uint8Array([0xd0, 0xcf, 0x11, 0xe0])], 'old.xls'))
  expect(await screen.findByRole('alert')).toHaveTextContent(/old .xls file/)
})
