import type { Bot } from 'grammy';

import { formatActorName } from '@/features/telegram-format/user-name';

import type { BotContext } from '@/lib/bot-types';

export function registerMessageReactionHandler(bot: Bot<BotContext>) {
  bot.on('message_reaction', async (ctx) => {
    console.log('[bot:event] message_reaction', ctx.update.message_reaction);
    const reactionUpdate = ctx.update.message_reaction;
    const actor = formatActorName(
      reactionUpdate.user,
      reactionUpdate.actor_chat?.title || 'Someone',
    );
    const oldReactions = reactionUpdate.old_reaction.map((reaction) => {
      if (reaction.type === 'emoji' && reaction.emoji) {
        return reaction.emoji;
      }
      if (reaction.type === 'custom_emoji' && reaction.custom_emoji_id) {
        return `[custom:${reaction.custom_emoji_id}]`;
      }
      return `[${reaction.type}]`;
    });
    const newReactions = reactionUpdate.new_reaction.map((reaction) => {
      if (reaction.type === 'emoji' && reaction.emoji) {
        return reaction.emoji;
      }
      if (reaction.type === 'custom_emoji' && reaction.custom_emoji_id) {
        return `[custom:${reaction.custom_emoji_id}]`;
      }
      return `[${reaction.type}]`;
    });
    const oldSet = new Set(oldReactions);
    const newSet = new Set(newReactions);
    const addedReactions = newReactions.filter(
      (reaction) => !oldSet.has(reaction),
    );
    const removedReactions = oldReactions.filter(
      (reaction) => !newSet.has(reaction),
    );

    const text =
      addedReactions.length > 0
        ? `${actor} reacted to message #${reactionUpdate.message_id} with ${addedReactions.join(', ')}`
        : removedReactions.length > 0
          ? `${actor} removed reaction(s) ${removedReactions.join(', ')} from message #${reactionUpdate.message_id}`
          : `${actor} updated reactions on message #${reactionUpdate.message_id}`;

    await ctx.api.sendMessage(reactionUpdate.chat.id, text);
  });
}
