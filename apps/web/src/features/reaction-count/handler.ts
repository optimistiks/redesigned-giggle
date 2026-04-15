import type { Bot } from '@/layers/shared/bot/bot-types';
import { resolveCustomEmojiPlaceholders } from '@/layers/shared/lib/utils/telegram-custom-emoji';
import { formatReactionHtmlFragment } from '@/layers/shared/lib/utils/telegram-html';

export function registerMessageReactionCountHandler(bot: Bot) {
  bot.on('message_reaction_count', async (ctx) => {
    console.log(
      '[bot:event] message_reaction_count',
      ctx.update.message_reaction_count,
    );
    const reactionCountUpdate = ctx.update.message_reaction_count;

    const customIds = reactionCountUpdate.reactions
      .map((rc) => rc.type)
      .filter((t) => t.type === 'custom_emoji')
      .map((t) => t.custom_emoji_id);
    const placeholderById = await resolveCustomEmojiPlaceholders(
      ctx.api,
      customIds,
    );

    const summary =
      reactionCountUpdate.reactions.length > 0
        ? reactionCountUpdate.reactions
            .map(
              (reactionCount) =>
                `${formatReactionHtmlFragment(reactionCount.type, placeholderById)} x${reactionCount.total_count}`,
            )
            .join(', ')
        : 'none';

    await ctx.api.sendMessage(
      reactionCountUpdate.chat.id,
      `Anonymous reactions updated for message #${reactionCountUpdate.message_id}: ${summary}`,
      { parse_mode: 'HTML' },
    );
  });
}
