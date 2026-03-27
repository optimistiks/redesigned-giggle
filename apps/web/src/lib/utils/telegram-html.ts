/**
 * HTML parse_mode helpers for Telegram Bot API.
 * Custom emoji: https://core.telegram.org/bots/api#html-style
 * (requires bot owner's Premium as of Bot API 9.4)
 */
export function escapeTelegramHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlAttribute(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

/** Single reaction as HTML for sendMessage(parse_mode: "HTML"). */
export function formatReactionHtmlFragment(reaction: {
  type: string;
  emoji?: string;
  custom_emoji_id?: string;
}): string {
  if (reaction.type === 'emoji' && reaction.emoji) {
    return escapeTelegramHtml(reaction.emoji);
  }
  if (reaction.type === 'custom_emoji' && reaction.custom_emoji_id) {
    const id = escapeHtmlAttribute(reaction.custom_emoji_id);
    return `<tg-emoji emoji-id="${id}">\u{1f642}</tg-emoji>`;
  }
  return escapeTelegramHtml(`[${reaction.type}]`);
}
