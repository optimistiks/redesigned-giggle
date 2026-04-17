import type { locales } from '@/layers/shared/i18n/config/locale-config';

type Locale = (typeof locales)[number];

export type { Locale };
