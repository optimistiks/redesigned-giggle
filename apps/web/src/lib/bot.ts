import {
  Bot,
  type Context,
  session,
  type SessionFlavor,
  type StorageAdapter,
} from 'grammy';

import { insertIncomingTelegramMessage } from '@/features/insert-incoming-telegram-message/insert-incoming-telegram-message';
import { env } from '@/lib/env';
import {
  createEnhancedSessionStorage,
  createNeonPsqlSessionStorage,
  type PocSessionFragment,
} from '@/lib/grammy-session';

/**
 * One multi fragment (`poc`). grammY does not support `lazySession` with
 * `type: "multi"` (runtime: "Cannot use lazy multi sessions!").
 */
export type SessionData = {
  poc: PocSessionFragment;
};

export type BotContext = Context & SessionFlavor<SessionData>;

function formatUserName(user: {
  first_name: string;
  last_name?: string;
  username?: string;
}) {
  return `${user.first_name}${user.last_name ? ` ${user.last_name}` : ''}${user.username ? ` (@${user.username})` : ''}`;
}

function formatActorName(
  user:
    | {
        first_name: string;
        last_name?: string;
        username?: string;
      }
    | undefined,
  fallback = 'Someone',
) {
  return user ? formatUserName(user) : fallback;
}

function registerBotHandlers(bot: Bot<BotContext>) {
  bot.on('message', async (ctx) => {
    console.log('[bot:event] message', ctx.update.message);
    const msg = ctx.message;
    await insertIncomingTelegramMessage({
      userId: msg.from ? BigInt(msg.from.id) : null,
      chatId: BigInt(msg.chat.id),
      messageId: msg.message_id,
      messageAt: new Date(msg.date * 1000),
    });
    const { from } = ctx;
    const name = from ? formatUserName(from) : 'unknown';

    const prevId =
      from !== undefined
        ? ctx.session.poc.lastMessageIdByUser[String(from.id)]
        : undefined;
    if (from !== undefined) {
      ctx.session.poc.lastMessageIdByUser[String(from.id)] = msg.message_id;
    }

    const prevHint =
      prevId !== undefined ? ` (previous message id for you: ${prevId})` : '';

    await ctx.reply(
      `Hello, ${name}! You said: ${ctx.message.text ?? '(no text)'}${prevHint}`,
    );
  });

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

  bot.on('edited_message', async (ctx) => {
    console.log('[bot:event] edited_message', ctx.update.edited_message);
    const editedMessage = ctx.update.edited_message;
    const actor = formatActorName(editedMessage.from, 'Someone');
    await ctx.api.sendMessage(
      editedMessage.chat.id,
      `${actor} edited message #${editedMessage.message_id}: ${editedMessage.text ?? '(no text)'}`,
    );
  });

  bot.on('my_chat_member', async (ctx) => {
    console.log('[bot:event] my_chat_member', ctx.update.my_chat_member);
    const chatMemberUpdate = ctx.update.my_chat_member;
    const actor = formatActorName(chatMemberUpdate.from);
    await ctx.api.sendMessage(
      chatMemberUpdate.chat.id,
      `${actor} changed bot chat-member status: ${chatMemberUpdate.old_chat_member.status} -> ${chatMemberUpdate.new_chat_member.status}`,
    );
  });
}

function pocInitial(): PocSessionFragment {
  return { lastMessageIdByUser: {} };
}

export type CreateBotOptions = {
  /**
   * Raw session storage for the `poc` fragment (wrapped with `enhanceStorage` in `createBot`).
   * Tests should pass `new MemorySessionStorage()`. Production omits this and uses Neon.
   */
  pocSessionStorage?: StorageAdapter<PocSessionFragment>;
};

export async function createBot(
  token: string,
  options: CreateBotOptions = {},
): Promise<Bot<BotContext>> {
  const pocStorage = options.pocSessionStorage
    ? createEnhancedSessionStorage(options.pocSessionStorage)
    : await createNeonPsqlSessionStorage();

  const bot = new Bot<BotContext>(token);

  bot.use(
    session({
      type: 'multi',
      poc: {
        initial: pocInitial,
        storage: pocStorage,
      },
    }),
  );

  registerBotHandlers(bot);
  return bot;
}

let botSingleton: Bot<BotContext> | undefined;
let botSingletonPromise: Promise<Bot<BotContext>> | undefined;

export async function getBot(): Promise<Bot<BotContext>> {
  if (botSingleton) {
    return botSingleton;
  }
  if (botSingletonPromise === undefined) {
    botSingletonPromise = createBot(env.BOT_TOKEN).then((b) => {
      botSingleton = b;
      return b;
    });
  }
  return botSingletonPromise;
}
