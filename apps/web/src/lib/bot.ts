import { Bot } from 'grammy';

export function createBot(token: string) {
  const bot = new Bot(token);

  bot.on('message', async (ctx) => {
    const { from } = ctx;
    const name = from
      ? `${from.first_name}${from.last_name ? ` ${from.last_name}` : ''}${from.username ? ` (@${from.username})` : ''}`
      : 'unknown';
    await ctx.reply(
      `Hello, ${name}! You said: ${ctx.message.text ?? '(no text)'}`,
    );
  });

  bot.on('message_reaction', async (ctx) => {
    const reactionUpdate = ctx.update.message_reaction;
    const actor = reactionUpdate.user
      ? `${reactionUpdate.user.first_name}${reactionUpdate.user.last_name ? ` ${reactionUpdate.user.last_name}` : ''}${reactionUpdate.user.username ? ` (@${reactionUpdate.user.username})` : ''}`
      : reactionUpdate.actor_chat?.title || 'Someone';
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

  bot.on('message_reaction_count', async (ctx) => {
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

  return bot;
}

const { BOT_TOKEN: token } = process.env;

if (!token) {
  throw new Error('BOT_TOKEN environment variable is not set');
}

// Export a singleton bot instance for serverless webhook handlers.
export const bot = createBot(token);
