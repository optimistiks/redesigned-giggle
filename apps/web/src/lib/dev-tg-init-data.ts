/**
 * SessionStorage key for optional dev / E2E override of Telegram init data (raw query string).
 * instrumentation-client reads it when present; Playwright fixture sets it via addInitScript and removes it after the test.
 */
export const DEV_TG_INIT_DATA_SESSION_KEY = '__dev_tg_init_data';
