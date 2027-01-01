import { Delete } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FieldValue } from '../../calculators/core/types'
import { type NumberFieldSpec, type PadKey, pressKey, settle } from './numberField'

const KEYS: PadKey[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'delete']

interface Props {
  field: NumberFieldSpec
  value: FieldValue
  onChange: (value: string) => void
  onDone: () => void
}

// Our own pad instead of the phone keyboard, because the keyboard would push
// the result out of view. Every key press updates the result right away.
// Render it with a `key` per field, so each field starts fresh.
export default function NumberPad({ field, value, onChange, onDone }: Props) {
  const [fresh, setFresh] = useState(true)

  const press = (key: PadKey) => {
    onChange(pressKey(field, String(value), key, fresh))
    setFresh(false)
  }

  // Tablets and folding phones can have a real keyboard.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement && e.target.type === 'text') return
      const key = e.key === 'Backspace' ? 'delete' : e.key === ',' ? '.' : e.key
      if (!KEYS.includes(key as PadKey)) return
      e.preventDefault()
      press(key as PadKey)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  return (
    <>
      <div className="grid grid-cols-3 gap-1.5">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => press(key)}
            disabled={key === '.' && field.whole}
            aria-label={key === 'delete' ? 'Delete' : key === '.' ? 'Decimal point' : undefined}
            className="h-12 rounded-lg bg-gray-100 active:bg-gray-200 text-xl font-medium text-gray-900 flex items-center justify-center touch-manipulation disabled:opacity-0"
          >
            {key === 'delete' ? <Delete className="w-6 h-6" /> : key}
          </button>
        ))}
      </div>
      <button
        type="button"
        data-initial-focus
        onClick={() => {
          onChange(settle(field, value))
          onDone()
        }}
        className="h-12 rounded-lg bg-blue-600 active:bg-blue-700 text-white font-semibold"
      >
        Done
      </button>
    </>
  )
}
