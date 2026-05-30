import {
  defaultLocale,
  locales,
} from '@/layers/shared/i18n/config/locale-config'
import type { Locale } from '@/layers/shared/i18n/model/types'

import { i18n } from './i18n'

function normalizeLocale(locale?: string): Locale {
  if (locale && (locales as readonly string[]).includes(locale)) {
    return locale as Locale
  }
  return defaultLocale
}

export function setLocale(locale?: string) {
  void i18n.changeLanguage(normalizeLocale(locale))
}

export function getLocale(): Locale {
  return normalizeLocale(i18n.language)
}
