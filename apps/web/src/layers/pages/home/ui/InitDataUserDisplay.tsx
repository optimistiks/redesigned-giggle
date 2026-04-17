import type { MeResponse } from '@/layers/features/me';

export function InitDataUserDisplay({ user }: { user: MeResponse['user'] }) {
  return (
    <p>
      This is you:{' '}
      <code style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        {JSON.stringify(user, null, 2)}
      </code>
    </p>
  );
}
