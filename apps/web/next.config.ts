import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

if (!process.env.BOT_TOKEN) {
  throw new Error(
    'BOT_TOKEN environment variable is not set. ' +
    'Create apps/web/.env.local and add BOT_TOKEN=<your-token>.'
  );
}

const withNextIntl = createNextIntlPlugin('./src/core/i18n/i18n.ts');

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
