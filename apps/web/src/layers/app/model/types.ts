import type { locales } from '@/layers/app/config/locale-config';

type Locale = (typeof locales)[number];

export type { Locale };
