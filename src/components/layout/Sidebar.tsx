import { NavLink } from 'react-router-dom'
import { logout } from '../../store/authSlice.ts'
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'
import { BankLogoIcon, LogoutIcon, UserIcon } from '../ui/icons.tsx'
import { visibleNavItems } from './navItems.ts'

export function Sidebar() {
  const dispatch = useAppDispatch()
  const { role, user } = useAppSelector((s) => s.auth)
  const items = visibleNavItems(role)

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-surface lg:flex">
      <div className="flex items-center gap-2.5 px-6 py-5">
        <span className="flex size-9 items-center justify-center rounded-xl bg-accent-strong text-white">
          <BankLogoIcon size={18} />
        </span>
        <span className="font-display text-lg font-semibold">Dummy Bank</span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {items.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/dashboard'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-accent-tint text-accent'
                  : 'text-ink-soft hover:bg-field hover:text-ink'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={19} />
                <span className="flex-1">{label}</span>
                {isActive && <span className="size-1.5 rounded-full bg-accent" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line p-3">
        <div className="flex items-center gap-3 px-3 py-2">
          <span className="flex size-9 items-center justify-center rounded-full bg-accent-tint text-accent">
            <UserIcon size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user?.name}</p>
            <p className="truncate text-xs text-ink-faint">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void dispatch(logout(undefined))}
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-field hover:text-danger"
        >
          <LogoutIcon size={19} />
          Sign out
        </button>
      </div>
    </aside>
  )
}
