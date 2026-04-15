import type { Bot } from '@/layers/shared/bot/bot-types';
import { resolveCustomEmojiPlaceholders } from '@/layers/shared/lib/utils/telegram-custom-emoji';
import {
  escapeTelegramHtml,
  formatReactionHtmlFragment,
  reactionTypeStableKey,
} from '@/layers/shared/lib/utils/telegram-html';
import { formatActorName } from '@/layers/shared/lib/utils/telegram-user-name';

export function registerMessageReactionHandler(bot: Bot) {
  bot.on('message_reaction', async (ctx) => {
    console.log('[bot:event] message_reaction', ctx.update.message_reaction);
    const reactionUpdate = ctx.update.message_reaction;
    const actor = formatActorName(
      reactionUpdate.user,
      reactionUpdate.actor_chat?.title || 'Someone',
    );

    const customIds = [
      ...reactionUpdate.old_reaction,
      ...reactionUpdate.new_reaction,
    ]
      .filter((r) => r.type === 'custom_emoji')
      .map((r) => r.custom_emoji_id);
    const placeholderById = await resolveCustomEmojiPlaceholders(
      ctx.api,
      customIds,
    );

    const oldKeys = reactionUpdate.old_reaction.map(reactionTypeStableKey);
    const newKeys = reactionUpdate.new_reaction.map(reactionTypeStableKey);
    const oldKeySet = new Set(oldKeys);
    const newKeySet = new Set(newKeys);
    const addedReactions = reactionUpdate.new_reaction
      .filter((_, i) => !oldKeySet.has(newKeys[i]))
      .map((reaction) => formatReactionHtmlFragment(reaction, placeholderById));
    const removedReactions = reactionUpdate.old_reaction
      .filter((_, i) => !newKeySet.has(oldKeys[i]))
      .map((reaction) => formatReactionHtmlFragment(reaction, placeholderById));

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
