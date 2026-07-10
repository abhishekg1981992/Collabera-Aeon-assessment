import { NavLink } from 'react-router-dom'
import { useAppSelector } from '../../store/hooks.ts'
import { visibleNavItems } from './navItems.ts'

/** Mobile/tablet navigation (design ref: compact screens). */
export function BottomTabBar() {
  const role = useAppSelector((s) => s.auth.role)
  const items = visibleNavItems(role)

  return (
    <nav className="sticky bottom-0 z-10 flex border-t border-line bg-surface lg:hidden">
      {items.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/dashboard'}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
              isActive ? 'text-accent' : 'text-ink-faint'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon size={20} />
              <span>{label}</span>
              {isActive && <span className="size-1 rounded-full bg-accent" />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
