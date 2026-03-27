import type { Bot } from '@/lib/bot/bot-types';
import {
  escapeTelegramHtml,
  formatReactionHtmlFragment,
} from '@/lib/utils/telegram-html';
import { formatActorName } from '@/lib/utils/telegram-user-name';

export function registerMessageReactionHandler(bot: Bot) {
  bot.on('message_reaction', async (ctx) => {
    console.log('[bot:event] message_reaction', ctx.update.message_reaction);
    const reactionUpdate = ctx.update.message_reaction;
    const actor = formatActorName(
      reactionUpdate.user,
      reactionUpdate.actor_chat?.title || 'Someone',
    );
    const oldReactions = reactionUpdate.old_reaction.map((reaction) =>
      formatReactionHtmlFragment(reaction),
    );
    const newReactions = reactionUpdate.new_reaction.map((reaction) =>
      formatReactionHtmlFragment(reaction),
    );
    const oldSet = new Set(oldReactions);
    const newSet = new Set(newReactions);
    const addedReactions = newReactions.filter(
      (reaction) => !oldSet.has(reaction),
    );
    const removedReactions = oldReactions.filter(
      (reaction) => !newSet.has(reaction),
    );

    const actorHtml = escapeTelegramHtml(actor);
    const text =
      addedReactions.length > 0
        ? `${actorHtml} reacted to message #${reactionUpdate.message_id} with ${addedReactions.join(', ')}`
        : removedReactions.length > 0
          ? `${actorHtml} removed reaction(s) ${removedReactions.join(', ')} from message #${reactionUpdate.message_id}`
          : `${actorHtml} updated reactions on message #${reactionUpdate.message_id}`;

    await ctx.api.sendMessage(reactionUpdate.chat.id, text, {
      parse_mode: 'HTML',
    });
  });
}
