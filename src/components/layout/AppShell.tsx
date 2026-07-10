import type { ReactNode } from 'react'
import { BottomTabBar } from './BottomTabBar.tsx'
import { Sidebar } from './Sidebar.tsx'
import { Topbar } from './Topbar.tsx'

interface AppShellProps {
  title: string
  children: ReactNode
}

/** Desktop: sidebar + topbar. Compact: topbar + bottom tab bar. */
export function AppShell({ title, children }: AppShellProps) {
  return (
    <div className="flex min-h-dvh bg-canvas">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title={title} />
        <main className="flex-1 px-5 py-5 lg:px-8 lg:py-6">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
        <BottomTabBar />
      </div>
    </div>
  )
}
