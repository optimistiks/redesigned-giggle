'use client';

import { InitDataUserDisplay } from '@/components/InitDataUserDisplay';
import { useInitDataQuery } from '@/layers/shared/hooks/useInitDataQuery';
import { meResponseSchema } from '@/lib/api/me-response';

export function InitDataUserSection() {
  const { data, isPending, isError, error, rawInitData } = useInitDataQuery({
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

  return <InitDataUserDisplay user={data.user} />;
}
