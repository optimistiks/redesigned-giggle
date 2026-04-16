import type { Middleware } from 'grammy';

import { insertIncomingTelegramMessage } from '@/features/insert-incoming-telegram-message/insert-incoming-telegram-message';

import type { BotContext } from '@/layers/shared/bot/bot-types';
import { formatUserName } from '@/layers/shared/lib/telegram-user-name';

export const greetingMiddleware: Middleware<BotContext> = async (ctx) => {
  const msg = ctx.message;
  if (!msg) {
    return;
  }

  console.log('[bot:event] message', ctx.update.message);
  await insertIncomingTelegramMessage({
    userId: msg.from ? BigInt(msg.from.id) : null,
    chatId: BigInt(msg.chat.id),
    messageId: msg.message_id,
    messageAt: new Date(msg.date * 1000),
  });
  const { from } = ctx;
  const name = from ? formatUserName(from) : 'unknown';

  const session = await ctx.session;
  let prevHint = '';
  if (from != null) {
    const prevId = session.lastMessageIdByUser[String(from.id)];
    if (prevId != null) {
      prevHint = ` (previous message id for you: ${prevId})`;
    }
    session.lastMessageIdByUser[String(from.id)] = msg.message_id;
  }

  await ctx.reply(
    `Hello, ${name}! You said: ${ctx.message.text ?? '(no text)'}${prevHint}`,
  );
};
