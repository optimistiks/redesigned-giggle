'use client'

import { Select } from '@telegram-apps/telegram-ui'
import type { FC } from 'react'
import { useTranslation } from 'react-i18next'

import { localesMap } from '@/layers/shared/i18n/config/locale-config'
import { setLocale } from '@/layers/shared/i18n/lib/locale'
import type { Locale } from '@/layers/shared/i18n/model/types'

export const LocaleSwitcher: FC = () => {
  const { i18n } = useTranslation()

  const onChange = (value: string) => {
    setLocale(value as Locale)
  }

  return (
    <Select
      value={i18n.language}
      onChange={({ target }) => onChange(target.value)}
    >
      {localesMap.map((locale) => (
        <option key={locale.key} value={locale.key}>
          {locale.title}
        </option>
      ))}
    </Select>
  )
}
