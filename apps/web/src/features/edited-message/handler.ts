import type { Bot } from 'grammy';

import { formatActorName } from '@/features/telegram-format/user-name';

import type { BotContext } from '@/lib/bot-types';

export function registerEditedMessageHandler(bot: Bot<BotContext>) {
  bot.on('edited_message', async (ctx) => {
    console.log('[bot:event] edited_message', ctx.update.edited_message);
    const editedMessage = ctx.update.edited_message;
    const actor = formatActorName(editedMessage.from, 'Someone');
    await ctx.api.sendMessage(
      editedMessage.chat.id,
      `${actor} edited message #${editedMessage.message_id}: ${editedMessage.text ?? '(no text)'}`,
    );
  });
}
