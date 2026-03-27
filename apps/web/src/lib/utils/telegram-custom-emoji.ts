import type { Api } from 'grammy';
import type { Sticker } from 'grammy/types';

export const FALLBACK_CUSTOM_EMOJI_PLACEHOLDER = '\u{1f642}';

/**
 * Fetches Sticker rows for custom emoji ids via getCustomEmojiStickers
 * (Sticker.emoji — see https://core.telegram.org/bots/api#sticker).
 * One API call may cover several ids in the same update.
 */
export async function fetchCustomEmojiStickers(
  api: Pick<Api, 'getCustomEmojiStickers'>,
  customEmojiIds: string[],
): Promise<Sticker[]> {
  const unique = [...new Set(customEmojiIds)].filter(Boolean);
  if (unique.length === 0) return [];

  try {
    return await api.getCustomEmojiStickers(unique);
  } catch {
    return [];
  }
}
