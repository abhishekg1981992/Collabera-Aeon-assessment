import { AppShell } from '../../components/layout/AppShell.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { PillButton } from '../../components/ui/PillButton.tsx'
import {
  ChevronRightIcon,
  DeviceIcon,
  LogoutIcon,
  SettingsIcon,
  ShieldIcon,
  UserIcon,
} from '../../components/ui/icons.tsx'
import { logout } from '../../store/authSlice.ts'
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'

const securityItems = [
  { label: 'Change password', icon: ShieldIcon },
  { label: 'Two-factor authentication', icon: DeviceIcon },
  { label: 'Manage trusted devices', icon: SettingsIcon },
]

export function SettingsPage() {
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)

  return (
    <AppShell title="Settings">
      <div className="max-w-md space-y-4">
        <Card tinted className="flex items-center gap-4 p-5">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-surface text-accent">
            <UserIcon size={26} />
          </span>
          <div>
            <p className="font-semibold text-ink">{user?.name}</p>
            <p className="text-sm text-ink-soft">{user?.email}</p>
            <p className="text-xs text-ink-faint">Member since Jan 2024</p>
          </div>
        </Card>

        <Card tinted className="overflow-hidden">
          <p className="px-4 pt-4 pb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-faint">
            Security
          </p>
          <ul className="divide-y divide-line">
            {securityItems.map(({ label, icon: Icon }) => (
              <li key={label}>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-sm font-medium text-ink hover:bg-field"
                >
                  <Icon size={18} />
                  <span className="flex-1">{label}</span>
                  <ChevronRightIcon size={18} />
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <PillButton
          fullWidth
          variant="danger-outline"
          onClick={() => void dispatch(logout(undefined))}
        >
          <LogoutIcon size={18} />
          Sign out
        </PillButton>
      </div>
    </AppShell>
  )
}
