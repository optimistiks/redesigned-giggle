export function formatUserName(user: {
  first_name: string;
  last_name?: string;
  username?: string;
}) {
  return `${user.first_name}${user.last_name ? ` ${user.last_name}` : ''}${user.username ? ` (@${user.username})` : ''}`;
}

export function formatActorName(
  user:
    | {
        first_name: string;
        last_name?: string;
        username?: string;
      }
    | undefined,
  fallback = 'Someone',
) {
  return user ? formatUserName(user) : fallback;
}
