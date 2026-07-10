import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AppShell } from '../../components/layout/AppShell.tsx'
import { TransactionRow } from '../../components/transactions/TransactionRow.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { useTransactions } from '../../hooks/useTransactions.ts'

const balanceTrend = [
  { month: 'Jan', balance: 12400 },
  { month: 'Feb', balance: 13900 },
  { month: 'Mar', balance: 15200 },
  { month: 'Apr', balance: 16050 },
  { month: 'May', balance: 16900 },
  { month: 'Jun', balance: 17600 },
  { month: 'Jul', balance: 18240 },
]

const incomeVsSpending = [
  { month: 'Jan', income: 4200, spending: 2600 },
  { month: 'Feb', income: 4200, spending: 3100 },
  { month: 'Mar', income: 4500, spending: 2800 },
  { month: 'Apr', income: 5300, spending: 3400 },
  { month: 'May', income: 4250, spending: 2900 },
  { month: 'Jun', income: 4600, spending: 3050 },
  { month: 'Jul', income: 4250, spending: 1364 },
]

const axis = { fontSize: 11, fill: 'var(--ink-faint)' }

export function OverviewPage() {
  const { data, loading } = useTransactions()
  const recent = data?.slice(0, 5) ?? []

  return (
    <AppShell title="Dashboard">
      <div className="space-y-5">
        <HeroBalance />

        <div className="grid gap-5 lg:grid-cols-2">
          <Card tinted className="p-5">
            <h2 className="mb-4 text-sm font-semibold">Balance trend</h2>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={balanceTrend} margin={{ left: -8, right: 8, top: 4 }}>
                <defs>
                  <linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--gold)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--gold)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} />
                <YAxis
                  tick={axis}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v / 1000}k`}
                />
                <Tooltip formatter={(v) => `$${Number(v).toLocaleString()}`} />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke="var(--gold)"
                  strokeWidth={2}
                  fill="url(#balanceFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          <Card tinted className="p-5">
            <h2 className="mb-4 text-sm font-semibold">Income vs Spending</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={incomeVsSpending} margin={{ left: -8, right: 8, top: 4 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} />
                <YAxis
                  tick={axis}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v / 1000}k`}
                />
                <Tooltip formatter={(v) => `$${Number(v).toLocaleString()}`} />
                <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
                <Bar dataKey="income" fill="var(--success-bright)" radius={[3, 3, 0, 0]} />
                <Bar dataKey="spending" fill="var(--gold-soft)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3.5">
            <h2 className="text-sm font-semibold">Recent transactions</h2>
            <Link to="/dashboard/transactions" className="text-xs font-semibold text-accent">
              View all
            </Link>
          </div>
          <div className="divide-y divide-line border-t border-line">
            {loading && <p className="px-4 py-6 text-sm text-ink-faint">Loading…</p>}
            {!loading &&
              recent.map((txn) => <TransactionRow key={txn.id} txn={txn} />)}
          </div>
        </Card>
      </div>
    </AppShell>
  )
}

function HeroBalance() {
  return (
    <div
      className="relative overflow-hidden rounded-2xl p-6 text-white"
      style={{
        background:
          'radial-gradient(120% 120% at 85% 0%, var(--hero-grad-2), transparent 55%), var(--hero-grad-1)',
      }}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/60">
        Total balance
      </p>
      <p className="mt-1 font-display text-4xl font-semibold">
        $18,240<span className="text-2xl text-white/70">.50</span>
      </p>
      <p className="mt-1 text-sm text-white/60">Checking •••• 4821</p>

      <div className="mt-5 flex gap-6">
        <Stat label="Income" value="+$4,250" tone="income" />
        <Stat label="Spending" value="-$1,364" tone="spending" />
      </div>
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone: 'income' | 'spending' }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-8 items-center justify-center rounded-full bg-white/10 text-sm">
        {tone === 'income' ? '↗' : '↘'}
      </span>
      <div>
        <p className="text-[11px] text-white/60">{label}</p>
        <p className={`text-sm font-semibold ${tone === 'income' ? 'text-success-bright' : 'text-danger-soft'}`}>
          {value}
        </p>
      </div>
    </div>
  )
}
