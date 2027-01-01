import { ChevronLeft } from 'lucide-react'
import { useBack } from '../../hooks/useBack'

// Top of a screen that was opened from a tab: a way back and the title.
export default function PhoneBackBar({ title }: { title?: string }) {
  const back = useBack()
  return (
    <header className="lg:hidden sticky top-0 z-30 bg-gray-100/90 backdrop-blur-xl pt-[env(safe-area-inset-top)]">
      <div className="h-14 px-1 grid grid-cols-[2.75rem_1fr_2.75rem] items-center">
        <button
          type="button"
          onClick={back}
          aria-label="Back"
          className="pressable w-11 h-11 flex items-center justify-center text-blue-700"
        >
          <ChevronLeft className="w-7 h-7" />
        </button>
        <span className="truncate text-center text-[17px] font-semibold text-gray-900">
          {title}
        </span>
      </div>
    </header>
  )
}
