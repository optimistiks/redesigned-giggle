import type { Filter, Middleware } from 'grammy';

import type { BotContext } from '@/layers/shared/bot/bot-types';
import { formatActorName } from '@/layers/shared/lib/telegram-user-name';

export const myChatMemberMiddleware: Middleware<
  Filter<BotContext, 'my_chat_member'>
> = async (ctx) => {
  const chatMemberUpdate = ctx.update.my_chat_member;
  console.log('[bot:event] my_chat_member', chatMemberUpdate);
  const actor = formatActorName(chatMemberUpdate.from);
  await ctx.api.sendMessage(
    chatMemberUpdate.chat.id,
    `${actor} changed bot chat-member status: ${chatMemberUpdate.old_chat_member.status} -> ${chatMemberUpdate.new_chat_member.status}`,
  );
};
