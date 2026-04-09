/**
 * SessionStorage key for optional dev / E2E override of Telegram init data (raw query string).
 * Read once per load in instrumentation-client; Playwright sets it via addInitScript and clears it in teardown.
 */
export const DEV_TG_INIT_DATA_SESSION_KEY = '__dev_tg_init_data';
