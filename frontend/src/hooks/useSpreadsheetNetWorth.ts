import { useCallback, useEffect, useMemo, useState } from 'react'
import { analytics } from '../api/analytics'
import type { Corrections } from '../spreadsheet/corrections'
import { applyCorrections, correctAccount, NO_CORRECTIONS } from '../spreadsheet/corrections'
import { parseDelimited } from '../spreadsheet/delimited'
import { loadFromDevice, removeFromDevice, saveToDevice } from '../spreadsheet/deviceStore'
import { EXAMPLE_NAME, EXAMPLE_SHEET } from '../spreadsheet/example'
import { interpret } from '../spreadsheet/interpret'
import { openSpreadsheet } from '../spreadsheet/openFile'
import type { Category, CurrencyCode, Reading, Sheet, Source } from '../spreadsheet/types'
import { SpreadsheetError } from '../spreadsheet/types'
import { localIsoDate } from '../utils/dates'

export interface Problem {
  title: string
  detail: string
}

const PROBLEMS: Record<'no-balances' | 'income-and-spending', Problem> = {
  'no-balances': {
    title: 'No account balances found.',
    detail:
      'It needs account names with amounts next to them. Dates are optional. You can also copy just that part of the sheet and paste it.',
  },
  'income-and-spending': {
    title: 'This looks like income and spending, not balances.',
    detail:
      'Net worth needs what each account holds and what you owe. If you keep that in another file, open that one.',
  },
}
const UNREADABLE: Problem = {
  title: 'That file could not be read.',
  detail: 'It may be damaged or in an unusual format. Try saving it again as .xlsx or .csv.',
}

interface Opened {
  reading: Reading
  /** Missing when the numbers come from the copy kept on this device. */
  source?: Source
  sheets?: Sheet[]
  isExample: boolean
  savedOn?: string
}

// State for the no-account net worth page: what is open, what the person
// corrected, and whether to keep a copy on this device. Nothing here talks to
// the server; the one analytics event says only how the reading went.
export function useSpreadsheetNetWorth() {
  const [saved] = useState(loadFromDevice)
  const [opened, setOpened] = useState<Opened | null>(
    saved && { reading: saved.reading, isExample: false, savedOn: saved.savedOn }
  )
  const [corrections, setCorrections] = useState<Corrections>(saved?.corrections ?? NO_CORRECTIONS)
  const [remember, setRemember] = useState(saved !== null)
  const [storageFailed, setStorageFailed] = useState(false)
  const [problem, setProblem] = useState<Problem | null>(null)

  const show = useCallback((sheets: Sheet[], isExample = false, sheetName?: string) => {
    const result = interpret(sheets, { today: localIsoDate(), sheetName })
    if (!isExample) analytics.spreadsheetOpened(result.ok ? result.reading.layout : result.problem)
    if (!result.ok) {
      setProblem(PROBLEMS[result.problem])
      return
    }
    setProblem(null)
    setOpened({ reading: result.reading, source: result.source, sheets, isExample })
  }, [])

  const openFile = useCallback(
    async (file: File) => {
      try {
        show(await openSpreadsheet(file))
      } catch (error) {
        analytics.spreadsheetOpened('unreadable')
        setProblem(
          error instanceof SpreadsheetError
            ? { title: UNREADABLE.title, detail: error.message }
            : UNREADABLE
        )
      }
    },
    [show]
  )

  // Keep the copy in step with what is on screen. The example is never stored.
  useEffect(() => {
    if (!remember || !opened || opened.isExample) return
    const savedOn = opened.savedOn ?? localIsoDate()
    setStorageFailed(!saveToDevice({ savedOn, reading: opened.reading, corrections }))
  }, [remember, opened, corrections])

  const reading = useMemo(
    () =>
      opened && (opened.isExample ? opened.reading : applyCorrections(opened.reading, corrections)),
    [opened, corrections]
  )

  return {
    reading,
    source: opened?.source,
    isExample: opened?.isExample ?? false,
    savedOn: opened?.savedOn,
    problem,
    remember,
    storageFailed,
    openFile,
    openPasted: (text: string) => show([parseDelimited(text, 'Pasted cells')]),
    openExample: () => show([parseDelimited(EXAMPLE_SHEET, EXAMPLE_NAME)], true),
    chooseSheet: (name: string) => opened?.sheets && show(opened.sheets, opened.isExample, name),
    setCategory: (name: string, category: Category) =>
      setCorrections((c) => correctAccount(c, name, { category })),
    setIncluded: (name: string, included: boolean) =>
      setCorrections((c) => correctAccount(c, name, { included })),
    setCurrency: (currency: CurrencyCode) => setCorrections((c) => ({ ...c, currency })),
    setRemember: (on: boolean) => {
      setRemember(on)
      setStorageFailed(false)
      if (!on) removeFromDevice()
    },
    close: () => {
      removeFromDevice()
      setRemember(false)
      setOpened(null)
      setCorrections(NO_CORRECTIONS)
      setProblem(null)
    },
  }
}
