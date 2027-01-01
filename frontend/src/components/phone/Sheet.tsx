import { type ReactNode, type TouchEvent, useEffect, useRef } from 'react'

/** How far a sheet must be pulled down before letting go closes it. */
const CLOSE_AFTER_PX = 80

interface Props {
  label: string
  onClose: () => void
  /** Dims the page behind it. Off for the number pad, where the result should stay clear. */
  dim?: boolean
  children: ReactNode
}

// A panel that slides up from the bottom. Uses the native modal dialog, which
// keeps focus inside and closes on Escape and the Android back gesture. Pulling
// down at the handle closes it too.
export default function Sheet({ label, onClose, dim = true, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog || dialog.open) return
    dialog.showModal()
    // Otherwise a text field could get the focus and open the keyboard.
    dialog.querySelector<HTMLElement>('[data-initial-focus]')?.focus()
  }, [])

  const startY = useRef(0)
  const pulled = (e: TouchEvent) =>
    Math.max(0, (e.changedTouches[0]?.clientY ?? 0) - startY.current)
  const moveTo = (px: number) => {
    if (ref.current) ref.current.style.transform = px > 0 ? `translateY(${px}px)` : ''
  }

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
      className={`phone-sheet fixed inset-x-0 top-auto bottom-0 m-0 mx-auto w-full max-w-xl max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-3xl bg-white p-0 text-gray-800 shadow-2xl ${dim ? 'backdrop:bg-black/50' : 'backdrop:bg-transparent'}`}
    >
      <div
        aria-hidden="true"
        onTouchStart={(e) => {
          startY.current = e.touches[0]?.clientY ?? 0
        }}
        onTouchMove={(e) => moveTo(pulled(e))}
        onTouchEnd={(e) => (pulled(e) > CLOSE_AFTER_PX ? onClose() : moveTo(0))}
        onTouchCancel={() => moveTo(0)}
        className="h-7 pt-2.5 touch-none"
      >
        <div className="w-10 h-1 mx-auto rounded-full bg-gray-300" />
      </div>
      <div className="flex flex-col gap-2.5 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {children}
      </div>
    </dialog>
  )
}
