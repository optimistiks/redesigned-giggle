import { Bot } from 'grammy';
import type {
  MessageReactionCountUpdated,
  MessageReactionUpdated,
  ReactionCount,
  ReactionType,
} from 'grammy/types';

function formatReaction(reaction: ReactionType): string {
  if (reaction.type === 'emoji' && reaction.emoji) {
    return reaction.emoji;
  }

  if (reaction.type === 'custom_emoji' && reaction.custom_emoji_id) {
    return `[custom:${reaction.custom_emoji_id}]`;
  }

  return `[${reaction.type}]`;
}

function getAddedReactions(
  oldReactions: ReactionType[],
  newReactions: ReactionType[],
) {
  const oldSet = new Set(oldReactions.map(formatReaction));
  return newReactions
    .map(formatReaction)
    .filter((reaction) => !oldSet.has(reaction));
}

function getRemovedReactions(
  oldReactions: ReactionType[],
  newReactions: ReactionType[],
) {
  const newSet = new Set(newReactions.map(formatReaction));
  return oldReactions
    .map(formatReaction)
    .filter((reaction) => !newSet.has(reaction));
}

function getReactionActorName(reactionUpdate: MessageReactionUpdated) {
  if (reactionUpdate.user) {
    const {
      first_name: firstName,
      last_name: lastName,
      username,
    } = reactionUpdate.user;
    return `${firstName}${lastName ? ` ${lastName}` : ''}${username ? ` (@${username})` : ''}`;
  }

  if (reactionUpdate.actor_chat?.title) {
    return reactionUpdate.actor_chat.title;
  }

  return 'Someone';
}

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
    const reactionUpdate: MessageReactionUpdated = ctx.update.message_reaction;
    const actor = getReactionActorName(reactionUpdate);
    const oldReactions = reactionUpdate.old_reaction;
    const newReactions = reactionUpdate.new_reaction;
    const addedReactions = getAddedReactions(oldReactions, newReactions);
    const removedReactions = getRemovedReactions(oldReactions, newReactions);

    const text =
      addedReactions.length > 0
        ? `${actor} reacted to message #${reactionUpdate.message_id} with ${addedReactions.join(', ')}`
        : removedReactions.length > 0
          ? `${actor} removed reaction(s) ${removedReactions.join(', ')} from message #${reactionUpdate.message_id}`
          : `${actor} updated reactions on message #${reactionUpdate.message_id}`;

    await ctx.api.sendMessage(reactionUpdate.chat.id, text);
  });

  bot.on('message_reaction_count', async (ctx) => {
    const reactionCountUpdate: MessageReactionCountUpdated =
      ctx.update.message_reaction_count;
    const reactions: ReactionCount[] = reactionCountUpdate.reactions;
    const summary =
      reactions.length > 0
        ? reactions
            .map(
              (reactionCount) =>
                `${formatReaction(reactionCount.type)} x${reactionCount.total_count}`,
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
