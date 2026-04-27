import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: Home,
});

function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-2 p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--sea-ink)]">
        Hello, world
      </h1>
      <p className="text-sm text-[var(--sea-ink-soft)]">
        TanStack Start sample (monorepo: <code>web-tanstack</code>)
      </p>
    </main>
  );
}
