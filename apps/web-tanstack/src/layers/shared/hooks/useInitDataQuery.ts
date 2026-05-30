'use client'

import { useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import { useRawInitData } from '@tma.js/sdk-react'
import type { z } from 'zod'

type InitDataQueryOptions<S extends z.ZodTypeAny> = {
  path: string
  responseSchema: S
}

export type InitDataQueryResult<T> = UseQueryResult<T, Error> & {
  rawInitData: string | undefined
}

async function fetchWithTmaInitData<S extends z.ZodTypeAny>(
  path: string,
  initDataRaw: string,
  responseSchema: S,
): Promise<z.infer<S>> {
  const res = await fetch(path, {
    headers: { Authorization: `tma ${initDataRaw}` },
  })
  const json: unknown = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err =
      typeof json === 'object' &&
      json !== null &&
      'error' in json &&
      typeof (json as { error: unknown }).error === 'string'
        ? (json as { error: string }).error
        : `Request failed (${res.status})`
    throw new Error(err)
  }
  const parsed = responseSchema.safeParse(json)
  if (!parsed.success) {
    throw new Error('Invalid response from server')
  }
  return parsed.data
}

/**
 * TanStack Query helper: GET `path` with `Authorization: tma <rawInitData>` when init data exists.
 * Response type is inferred from `responseSchema`.
 */
export function useInitDataQuery<S extends z.ZodTypeAny>({
  path,
  responseSchema,
}: InitDataQueryOptions<S>): InitDataQueryResult<z.infer<S>> {
  const rawInitData = useRawInitData()

  const query = useQuery({
    queryKey: ['init-data-api', path, rawInitData],
    queryFn: () => fetchWithTmaInitData(path, rawInitData!, responseSchema),
    enabled: Boolean(rawInitData),
  })

  return { ...query, rawInitData }
}
