import { type ReactNode, useEffect, useRef } from 'react'

interface Props {
  label: string
  onClose: () => void
  /** Dims the page behind it. Off for the number pad, where the result should stay clear. */
  dim?: boolean
  children: ReactNode
}

// A panel that slides up from the bottom. Uses the native modal dialog, which
// keeps focus inside and closes on Escape and the Android back gesture.
export default function Sheet({ label, onClose, dim = true, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog || dialog.open) return
    dialog.showModal()
    // Otherwise a text field could get the focus and open the keyboard.
    dialog.querySelector<HTMLElement>('[data-initial-focus]')?.focus()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className={`phone-sheet fixed inset-x-0 top-auto bottom-0 m-0 mx-auto w-full max-w-xl max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-2xl bg-white p-0 text-gray-800 shadow-2xl ${dim ? 'backdrop:bg-black/50' : 'backdrop:bg-transparent'}`}
    >
      <div className="flex flex-col gap-2.5 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {children}
      </div>
    </dialog>
  )
}
