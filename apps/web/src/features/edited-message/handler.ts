import type { Bot } from '@/layers/shared/bot/bot-types';
import { formatActorName } from '@/layers/shared/lib/utils/telegram-user-name';

export function registerEditedMessageHandler(bot: Bot) {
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
