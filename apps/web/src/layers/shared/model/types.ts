import type { locales } from '@/layers/shared/config/locale-config';

type Locale = (typeof locales)[number];

export type { Locale };
