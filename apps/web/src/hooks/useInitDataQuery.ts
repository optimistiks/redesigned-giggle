'use client';

import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { useRawInitData } from '@tma.js/sdk-react';
import type { z } from 'zod';

type InitDataQueryOptions<T> = {
  path: string;
  responseSchema: z.ZodType<T>;
};

export type InitDataQueryResult<T> = UseQueryResult<T, Error> & {
  rawInitData: string | undefined;
};

async function fetchWithTmaInitData<T>(
  path: string,
  initDataRaw: string,
  responseSchema: z.ZodType<T>,
): Promise<T> {
  const res = await fetch(path, {
    headers: { Authorization: `tma ${initDataRaw}` },
  });
  const json: unknown = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err =
      typeof json === 'object' &&
      json !== null &&
      'error' in json &&
      typeof (json as { error: unknown }).error === 'string'
        ? (json as { error: string }).error
        : `Request failed (${res.status})`;
    throw new Error(err);
  }
  const parsed = responseSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error('Invalid response from server');
  }
  return parsed.data;
}

/**
 * TanStack Query helper: GET `path` with `Authorization: tma <rawInitData>` when init data exists.
 */
export function useInitDataQuery<T>({
  path,
  responseSchema,
}: InitDataQueryOptions<T>): InitDataQueryResult<T> {
  const rawInitData = useRawInitData();

  const query = useQuery({
    queryKey: ['init-data-api', path, rawInitData],
    queryFn: () => fetchWithTmaInitData(path, rawInitData!, responseSchema),
    enabled: Boolean(rawInitData),
  });

  return { ...query, rawInitData };
}
