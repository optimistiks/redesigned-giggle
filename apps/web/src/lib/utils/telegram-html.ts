/**
 * HTML parse_mode helpers for Telegram Bot API.
 * Custom emoji: https://core.telegram.org/bots/api#html-style
 * (requires bot owner's Premium as of Bot API 9.4)
 */
import type { ReactionType, Sticker } from 'grammy/types';

import { FALLBACK_CUSTOM_EMOJI_PLACEHOLDER } from '@/lib/utils/telegram-custom-emoji';

export function escapeTelegramHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlAttribute(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

/** Stable id for diffing reactions (HTML output is not suitable — placeholders differ). */
export function reactionTypeStableKey(reaction: ReactionType): string {
  switch (reaction.type) {
    case 'emoji':
      return `emoji:${reaction.emoji}`;
    case 'custom_emoji':
      return `custom_emoji:${reaction.custom_emoji_id}`;
    case 'paid':
      return 'paid';
    default: {
      const r = reaction as { type?: string };
      return `other:${r.type ?? 'unknown'}`;
    }
  }
}

/**
 * Single reaction as HTML for sendMessage(parse_mode: "HTML").
 * For custom emoji, pass stickers from getCustomEmojiStickers (Sticker.emoji).
 */
export function formatReactionHtmlFragment(
  reaction: ReactionType,
  customEmojiStickers: Sticker[],
): string {
  if (reaction.type === 'emoji') {
    return escapeTelegramHtml(reaction.emoji);
  }
  if (reaction.type === 'custom_emoji') {
    const base =
      customEmojiStickers.find(
        (s) => s.custom_emoji_id === reaction.custom_emoji_id,
      )?.emoji ?? FALLBACK_CUSTOM_EMOJI_PLACEHOLDER;
    const id = escapeHtmlAttribute(reaction.custom_emoji_id);
    return `<tg-emoji emoji-id="${id}">${escapeTelegramHtml(base)}</tg-emoji>`;
  }
  if (reaction.type === 'paid') {
    return escapeTelegramHtml('[paid]');
  }
  return escapeTelegramHtml('[unknown]');
}
