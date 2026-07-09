import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'
import { setBrand, type Brand } from '../../store/themeSlice.ts'

const brands: Brand[] = ['PB', 'BB']

/** Segmented PB/BB brand toggle pill, present top-right of every screen. */
export function ThemeToggle() {
  const brand = useAppSelector((s) => s.theme.brand)
  const dispatch = useAppDispatch()

  return (
    <div
      role="radiogroup"
      aria-label="Brand theme"
      className="inline-flex items-center gap-0.5 rounded-full border border-line bg-surface p-0.5"
    >
      {brands.map((b) => (
        <button
          key={b}
          role="radio"
          aria-checked={brand === b}
          onClick={() => dispatch(setBrand(b))}
          className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
            brand === b ? 'bg-accent-strong text-white' : 'text-ink-faint hover:text-ink-soft'
          }`}
        >
          {b}
        </button>
      ))}
    </div>
  )
}
