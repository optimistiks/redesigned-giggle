import type { Bot } from 'grammy';

import { formatActorName } from '@/features/telegram-format/user-name';

import type { BotContext } from '@/lib/bot-types';

export function registerMyChatMemberHandler(bot: Bot<BotContext>) {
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
