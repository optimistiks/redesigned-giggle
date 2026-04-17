import type { Filter, Middleware } from 'grammy';

import type { BotContext } from '@/layers/shared/bot/bot-types';
import { formatActorName } from '@/layers/shared/lib/telegram-user-name';

export const editedMessageMiddleware: Middleware<
  Filter<BotContext, 'edited_message'>
> = async (ctx) => {
  const editedMessage = ctx.update.edited_message;
  console.log('[bot:event] edited_message', editedMessage);
  const actor = formatActorName(editedMessage.from, 'Someone');
  await ctx.api.sendMessage(
    editedMessage.chat.id,
    `${actor} edited message #${editedMessage.message_id}: ${editedMessage.text ?? '(no text)'}`,
  );
};
