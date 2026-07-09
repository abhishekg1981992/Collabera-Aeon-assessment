import { BankLogoIcon, ShieldIcon } from '../../components/ui/icons.tsx'

const features = [
  { icon: '◎', label: '256-bit AES encryption' },
  { icon: '▣', label: 'Multi-factor authentication' },
  { icon: '↗', label: 'Real-time portfolio insights' },
]

/** Dark brand panel on the left half of the desktop login screen. */
export function BrandPanel() {
  return (
    <div
      className="relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex"
      style={{
        background:
          'radial-gradient(120% 90% at 80% 110%, var(--brand-dark-2), transparent 60%), var(--brand-dark-1)',
      }}
    >
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-white">
          <BankLogoIcon size={18} />
        </span>
        <span className="font-display text-lg font-semibold">Dummy Bank</span>
      </div>

      <div className="max-w-sm space-y-6">
        <h2 className="font-display text-[2.6rem] leading-tight font-medium">
          Your money,
          <br />
          perfectly <em>ordered</em>.
        </h2>
        <p className="text-sm leading-relaxed text-white/70">
          Bank-grade security meets modern clarity. Every transaction, every account — right
          where you expect it.
        </p>
        <ul className="space-y-3.5">
          {features.map((f) => (
            <li key={f.label} className="flex items-center gap-3 text-sm text-white/85">
              <span className="flex size-7 items-center justify-center rounded-full bg-white/10 text-xs">
                {f.icon === '▣' ? <ShieldIcon size={14} /> : f.icon}
              </span>
              {f.label}
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs text-white/40">
        © 2026 NovaBank Financial Services, N.A. Member FDIC.
      </p>
    </div>
  )
}
