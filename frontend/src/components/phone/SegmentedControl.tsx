interface Option<T> {
  value: T
  label: string
  note?: string
}

interface Props<T> {
  label: string
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
}

export default function SegmentedControl<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: Props<T>) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 p-1 rounded-xl bg-gray-200">
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`flex-1 min-h-11 px-1 py-1.5 rounded-lg text-sm font-semibold ${active ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'}`}
          >
            {option.label}
            {option.note && <span className="block text-[13px] font-normal">{option.note}</span>}
          </button>
        )
      })}
    </div>
  )
}
