import { BankLogoIcon, BellIcon, UserIcon } from '../ui/icons.tsx'
import { ThemeToggle } from '../ui/ThemeToggle.tsx'

export function Topbar({ title }: { title: string }) {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface/90 px-5 py-3.5 backdrop-blur lg:px-8">
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-accent-strong text-white lg:hidden">
          <BankLogoIcon size={16} />
        </span>
        <h1 className="text-base font-semibold lg:text-lg">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <button
          type="button"
          aria-label="Notifications"
          className="flex size-9 items-center justify-center rounded-full bg-field text-ink-soft hover:text-ink"
        >
          <BellIcon size={18} />
        </button>
        <button
          type="button"
          aria-label="Account"
          className="flex size-9 items-center justify-center rounded-full bg-field text-ink-soft hover:text-ink"
        >
          <UserIcon size={18} />
        </button>
      </div>
    </header>
  )
}
