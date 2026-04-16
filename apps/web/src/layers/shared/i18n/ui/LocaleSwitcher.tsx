'use client';

import { Select } from '@telegram-apps/telegram-ui';
import { useLocale } from 'next-intl';
import { FC } from 'react';

import { localesMap } from '@/layers/shared/i18n/config/locale-config';
import { setLocale } from '@/layers/shared/i18n/lib/locale';
import type { Locale } from '@/layers/shared/i18n/model/types';

export const LocaleSwitcher: FC = () => {
  const locale = useLocale();

  const onChange = (value: string) => {
    const locale = value as Locale;
    setLocale(locale);
  };

  return (
    <Select value={locale} onChange={({ target }) => onChange(target.value)}>
      {localesMap.map((locale) => (
        <option key={locale.key} value={locale.key}>
          {locale.title}
        </option>
      ))}
    </Select>
  );
};
