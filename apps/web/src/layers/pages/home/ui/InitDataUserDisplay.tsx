import type { MeResponse } from '@/lib/api/me-response';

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
