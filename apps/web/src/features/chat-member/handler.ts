import type { Bot } from '@/layers/shared/bot/bot-types';
import { formatActorName } from '@/layers/shared/lib/utils/telegram-user-name';

export function registerMyChatMemberHandler(bot: Bot) {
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
