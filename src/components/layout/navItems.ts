import type { ComponentType } from 'react'
import type { Role } from '../../store/authSlice.ts'
import { CardIcon, HomeIcon, ListIcon, SettingsIcon } from '../ui/icons.tsx'

export interface NavItem {
  label: string
  to: string
  icon: ComponentType<{ size?: number }>
  /** Roles allowed to see this item; omitted = everyone. */
  roles?: Role[]
}

export const navItems: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: HomeIcon },
  { label: 'Transactions', to: '/dashboard/transactions', icon: ListIcon, roles: ['maker'] },
  { label: 'Cards', to: '/dashboard/cards', icon: CardIcon },
  { label: 'Settings', to: '/dashboard/settings', icon: SettingsIcon },
]

export function visibleNavItems(role: Role | null): NavItem[] {
  return navItems.filter((item) => !item.roles || (role && item.roles.includes(role)))
}
