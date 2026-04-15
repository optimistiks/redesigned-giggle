import { getRequestConfig } from 'next-intl/server';

import { defaultLocale, locales } from '@/layers/app/config/locale-config';
import { getLocale } from '@/layers/app/lib/locale';
import type { Locale } from '@/layers/app/model/types';

const i18nRequestConfig = getRequestConfig(async () => {
  const locale = (await getLocale()) as Locale;

  return {
    locale,
    messages:
      locale === defaultLocale || !locales.includes(locale)
        ? (await import(`@public/locales/${defaultLocale}.json`)).default
        : (await import(`@public/locales/${locale}.json`)).default,
  };
});

export default i18nRequestConfig;
