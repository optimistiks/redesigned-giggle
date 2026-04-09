'use client';

import { useInitDataQuery } from '@/hooks/useInitDataQuery';
import { meResponseSchema, type MeResponse } from '@/lib/api/me-response';

export function InitDataUserSection() {
  const { data, isPending, isError, error, rawInitData } =
    useInitDataQuery<MeResponse>({
      path: '/api/me',
      responseSchema: meResponseSchema,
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
