interface StepProgressProps {
  /** 0-based index of the active step. */
  active: number
  total?: number
}

/** Three short bars; the active step's bar is longer and accent-colored. */
export function StepProgress({ active, total = 3 }: StepProgressProps) {
  return (
    <div
      className="flex items-center gap-1.5"
      role="progressbar"
      aria-valuenow={active + 1}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-label={`Step ${active + 1} of ${total}`}
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-1 rounded-full transition-all ${
            i === active ? 'w-6 bg-accent' : 'w-2.5 bg-line'
          }`}
        />
      ))}
    </div>
  )
}
