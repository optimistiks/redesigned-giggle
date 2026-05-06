import { fsdDemoSharedTitle } from '@/layers/shared/lib/fsd-demo-title'

export function FsdDemoTag() {
  return (
    <span className="rounded-full border border-[var(--chip-line)] bg-[var(--chip-bg)] px-2 py-0.5 text-xs font-medium text-[var(--sea-ink)]">
      {fsdDemoSharedTitle}
    </span>
  )
}
