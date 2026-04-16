import { registerMyChatMemberHandler } from '@/features/chat-member/handler';
import { registerEditedMessageHandler } from '@/features/edited-message/handler';
import { registerMessageReactionCountHandler } from '@/features/reaction-count/handler';
import { registerMessageReactionHandler } from '@/features/reaction/handler';

import type { Bot } from '@/layers/shared/bot/bot-types';
import { greetingMiddleware } from '@/layers/features/greeting';

export function registerBotHandlers(bot: Bot) {
  bot.on('message', greetingMiddleware);
  registerMessageReactionHandler(bot);
  registerMessageReactionCountHandler(bot);
  registerEditedMessageHandler(bot);
  registerMyChatMemberHandler(bot);
}
