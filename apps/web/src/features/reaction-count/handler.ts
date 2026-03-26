import type { Bot } from 'grammy';

import type { BotContext } from '@/lib/bot-types';

export function registerMessageReactionCountHandler(bot: Bot<BotContext>) {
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
                `${
                  reactionCount.type.type === 'emoji' &&
                  reactionCount.type.emoji
                    ? reactionCount.type.emoji
                    : reactionCount.type.type === 'custom_emoji' &&
                        reactionCount.type.custom_emoji_id
                      ? `[custom:${reactionCount.type.custom_emoji_id}]`
                      : `[${reactionCount.type.type}]`
                } x${reactionCount.total_count}`,
            )
            .join(', ')
        : 'none';

    await ctx.api.sendMessage(
      reactionCountUpdate.chat.id,
      `Anonymous reactions updated for message #${reactionCountUpdate.message_id}: ${summary}`,
    );
  });
}
