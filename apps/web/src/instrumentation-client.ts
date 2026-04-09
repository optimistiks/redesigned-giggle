// This file is normally used for setting up analytics and other
// services that require one-time initialization on the client.

import { retrieveLaunchParams } from '@tma.js/sdk-react';
import { DEV_TG_INIT_DATA_SESSION_KEY } from '@/lib/dev-tg-init-data';
import { init } from './core/init';
import { mockEnv } from './mockEnv';

let devInitDataOverride: string | undefined;
if (typeof sessionStorage !== 'undefined') {
  const raw = sessionStorage.getItem(DEV_TG_INIT_DATA_SESSION_KEY);
  if (raw) {
    devInitDataOverride = raw;
    sessionStorage.removeItem(DEV_TG_INIT_DATA_SESSION_KEY);
  }
}

mockEnv(devInitDataOverride).then(() => {
  try {
    const launchParams = retrieveLaunchParams();
    const { tgWebAppPlatform: platform } = launchParams;
    const debug =
      (launchParams.tgWebAppStartParam || '').includes('debug') ||
      process.env.NODE_ENV === 'development';

    // Configure all application dependencies.
    init({
      debug,
      eruda: debug && ['ios', 'android'].includes(platform),
      mockForMacOS: platform === 'macos',
    });
  } catch (e) {
    console.log(e);
  }
});
