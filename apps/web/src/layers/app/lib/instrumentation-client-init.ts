import { retrieveLaunchParams } from '@tma.js/sdk-react';

import { DEV_TG_INIT_DATA_SESSION_KEY } from '@/layers/shared/config/constants';

import { init } from '@/layers/app/lib/init';
import { mockEnv } from '@/layers/app/lib/mockEnv';

/**
 * Client-side bootstrap for Next.js `instrumentation-client.ts` (mock env, then TMA init).
 */
export async function initInstrumentationClient(): Promise<void> {
  let devInitDataOverride: string | undefined;
  if (typeof sessionStorage !== 'undefined') {
    const raw = sessionStorage.getItem(DEV_TG_INIT_DATA_SESSION_KEY);
    if (raw) {
      devInitDataOverride = raw;
    }
  }

  await mockEnv(devInitDataOverride);

  try {
    const launchParams = retrieveLaunchParams();
    const { tgWebAppPlatform: platform } = launchParams;
    const debug =
      (launchParams.tgWebAppStartParam || '').includes('debug') ||
      process.env.NODE_ENV === 'development';

    await init({
      debug,
      eruda: debug && ['ios', 'android'].includes(platform),
      mockForMacOS: platform === 'macos',
    });
  } catch (e) {
    console.log(e);
  }
}
