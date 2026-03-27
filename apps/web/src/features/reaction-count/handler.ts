import type { Bot } from '@/lib/bot/bot-types';
import { formatReactionHtmlFragment } from '@/lib/utils/telegram-html';

export function registerMessageReactionCountHandler(bot: Bot) {
  bot.on('message_reaction_count', async (ctx) => {
    console.log(
      '[bot:event] message_reaction_count',
      ctx.update.message_reaction_count,
    );
    const reactionCountUpdate = ctx.update.message_reaction_count;
    const summary =
      reactionCountUpdate.reactions.length > 0
        ? reactionCountUpdate.reactions
            .map(
              (reactionCount) =>
                `${formatReactionHtmlFragment(reactionCount.type)} x${reactionCount.total_count}`,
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
