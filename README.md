# redesigned-giggle

Monorepo for a [Telegram Mini App](https://docs.telegram-mini-apps.com/) with a **grammY** bot webhook. The app lives in **`apps/web-tanstack`** ([TanStack Start](https://tanstack.com/start), Vite, Nitro, Drizzle, Postgres).

Stack highlights:

- [TanStack Start](https://tanstack.com/start) / [TanStack Router](https://tanstack.com/router)
- [TypeScript](https://www.typescriptlang.org/)
- [TON Connect](https://docs.ton.org/develop/dapps/ton-connect/overview)
- [@tma.js/sdk-react](https://docs.telegram-mini-apps.com/packages/tma-js-sdk-react)
- [Telegram UI](https://github.com/Telegram-Mini-Apps/TelegramUI)

> This repo uses [pnpm](https://pnpm.io/) workspaces and [Turborepo](https://turbo.build/). Use **pnpm** at the root (see root **`package.json`** **`packageManager`**).

## Install

```bash
pnpm install
```

## Local dev

From the repository root:

```bash
pnpm --filter web-tanstack env:decrypt   # requires age key; see apps/web-tanstack/README.md
pnpm dev
```

**`pnpm dev`** runs the **`web-tanstack`** dev server on the host (default port **3000** from **`.env`**). Optional Postgres: [`apps/web-tanstack/README.md`](apps/web-tanstack/README.md).

## Root scripts

| Script        | Purpose                                            |
| ------------- | -------------------------------------------------- |
| `dev`         | Development server(s) via Turborepo                |
| `build`       | Production build                                   |
| `start`       | Production server (`web-tanstack` only)            |
| `test`        | Vitest (unit, integration, browser)                |
| `e2e`         | Playwright E2E                                     |
| `lint`        | ESLint                                             |
| `type-check`  | TypeScript                                         |
| `fmt`         | Prettier                                           |
| `check`       | `fmt:check`, `lint`, `type-check`, `build`, `test` |
| `env:decrypt` | Decrypt SOPS secrets for packages that define it   |

```bash
pnpm run {script}
# Example: pnpm run build
```

Agent and CI conventions: root [`AGENTS.md`](AGENTS.md). Package details: [`apps/web-tanstack/README.md`](apps/web-tanstack/README.md).

## Bot and Mini App

Create a Telegram bot first — see the [platform guide](https://docs.telegram-mini-apps.com/platform/creating-new-app).

Mini Apps are meant to run inside Telegram, but you can develop in a normal browser. Outside Telegram, **`mockEnv`** in `apps/web-tanstack` simulates the Telegram environment in development only — do not enable that in production.

For in-Telegram testing, [@BotFather](https://t.me/botfather) needs an HTTPS Mini App URL. Use a tunnel or your deployed host; see [`apps/web-tanstack/README.md`](apps/web-tanstack/README.md) for env and webhook setup.

## Deploy

Production deploy uses **Kamal** and the **`apps/web-tanstack`** Docker image (see **`config/deploy.yml`** and **`apps/web-tanstack/AGENTS.md`**).

## Useful links

- [Platform documentation](https://docs.telegram-mini-apps.com/)
- [Telegram developers community chat](https://t.me/devs)
