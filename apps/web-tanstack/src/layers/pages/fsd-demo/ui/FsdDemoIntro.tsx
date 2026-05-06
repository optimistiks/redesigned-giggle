import { FsdDemoTag } from '@/layers/features/fsd-demo/ui/FsdDemoTag'
import { fsdDemoSharedTitle } from '@/layers/shared/lib/fsd-demo-title'

export function FsdDemoIntro() {
  return (
    <div className="space-y-3">
      <FsdDemoTag />
      <p className="m-0 text-sm text-[var(--sea-ink-soft)]">
        Page layer uses shared (“{fsdDemoSharedTitle}”) and the feature tag
        above.
      </p>
    </div>
  )
}
