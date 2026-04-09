'use client';

import { useQuery } from '@tanstack/react-query';
import { useRawInitData } from '@tma.js/sdk-react';

import { meResponseSchema, type MeResponse } from '@/lib/api/me-response';

async function fetchMe(initDataRaw: string): Promise<MeResponse> {
  const res = await fetch('/api/me', {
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
  const parsed = meResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error('Invalid response from server');
  }
  return parsed.data;
}

export function InitDataUserSection() {
  const rawInitData = useRawInitData();

  const { data, isPending, isError, error } = useQuery({
    queryKey: ['me', 'init-data', rawInitData],
    queryFn: () => fetchMe(rawInitData!),
    enabled: Boolean(rawInitData),
  });

  if (!rawInitData) {
    return (
      <p>
        Init data is not available. Open this mini app inside Telegram (or use
        valid launch parameters in development).
      </p>
    );
  }

  if (isPending) {
    return <p>Loading your Telegram user…</p>;
  }

  if (isError) {
    return (
      <p role="alert">
        Could not load user:{' '}
        {error instanceof Error ? error.message : 'Unknown error'}
      </p>
    );
  }

  return (
    <p>
      This is you:{' '}
      <code style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        {JSON.stringify(data.user, null, 2)}
      </code>
    </p>
  );
}
