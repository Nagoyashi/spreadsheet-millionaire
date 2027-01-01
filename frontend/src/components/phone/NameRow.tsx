interface Props {
  label: string
  value: string
  onChange: (value: string) => void
  onRemove: () => void
}

// Name field with a remove button, at the top of the sheets for list entries.
export default function NameRow({ label, value, onChange, onRemove }: Props) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        aria-label={label}
        value={value}
        maxLength={40}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 min-w-0 h-11 px-3 border border-gray-300 rounded-lg text-base font-semibold text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
      />
      <button
        type="button"
        onClick={onRemove}
        className="h-11 px-2 text-base font-semibold text-red-600"
      >
        Remove
      </button>
    </div>
  )
}
