import { useState } from 'react'
import { Card } from './components/ui/Card.tsx'
import { MfaDigitInput } from './components/ui/MfaDigitInput.tsx'
import { PillButton } from './components/ui/PillButton.tsx'
import { SecureWordBox } from './components/ui/SecureWordBox.tsx'
import { StepProgress } from './components/ui/StepProgress.tsx'
import { TextField } from './components/ui/TextField.tsx'
import { ThemeToggle } from './components/ui/ThemeToggle.tsx'

/**
 * TEMPORARY UI-kit preview — replaced by the router in a later step.
 * Lets us verify tokens, fonts, and brand switching before building pages.
 */
export default function App() {
  const [code, setCode] = useState('')

  return (
    <div className="mx-auto max-w-md space-y-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Welcome back</h1>
        <ThemeToggle />
      </div>
      <StepProgress active={1} />
      <Card className="space-y-5 p-6">
        <TextField label="Email" placeholder="you@dummybank.com" />
        <SecureWordBox word="SILVER CRANE" secondsLeft={42} expired={false} />
        <MfaDigitInput value={code} onChange={setCode} />
        <PillButton fullWidth>Continue</PillButton>
        <PillButton fullWidth disabled>
          Continue
        </PillButton>
        <PillButton variant="danger-outline" fullWidth>
          Sign out
        </PillButton>
      </Card>
    </div>
  )
}
