interface FilterChipProps {
  label: string
  active: boolean
  onClick: () => void
}

export function FilterChip({ label, active, onClick }: FilterChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
        active
          ? 'border border-gold/40 bg-gold/10 text-ink'
          : 'text-ink-soft hover:text-ink'
      }`}
    >
      {label}
    </button>
  )
}
