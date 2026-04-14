import type { Api } from 'grammy';

export const FALLBACK_CUSTOM_EMOJI_PLACEHOLDER = '\u{1f642}';

/**
 * Resolves base emoji placeholders for custom emoji ids via getCustomEmojiStickers
 * (Sticker.emoji — see https://core.telegram.org/bots/api#sticker).
 * One API call may cover several ids in the same update.
 */
export async function resolveCustomEmojiPlaceholders(
  api: Pick<Api, 'getCustomEmojiStickers'>,
  customEmojiIds: string[],
): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const unique = [...new Set(customEmojiIds)].filter(Boolean);
  if (unique.length === 0) return map;

  try {
    const stickers = await api.getCustomEmojiStickers(unique);
    for (const sticker of stickers) {
      if (sticker.custom_emoji_id && sticker.emoji) {
        map.set(sticker.custom_emoji_id, sticker.emoji);
      }
    }
  } catch {
    // Partial map is ok; callers use FALLBACK_CUSTOM_EMOJI_PLACEHOLDER per id.
  }

  return map;
}
