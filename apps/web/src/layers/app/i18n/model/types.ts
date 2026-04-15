import type { locales } from '../config/locale-config';

type Locale = (typeof locales)[number];

export type { Locale };
