import type { Bot } from 'grammy';

import { registerMessageHandler } from '@/features/bot-message/handler';
import { registerMyChatMemberHandler } from '@/features/chat-member/handler';
import { registerEditedMessageHandler } from '@/features/edited-message/handler';
import { registerMessageReactionCountHandler } from '@/features/reaction-count/handler';
import { registerMessageReactionHandler } from '@/features/reaction/handler';

import type { BotContext } from '@/lib/bot-types';

export function registerBotHandlers(bot: Bot<BotContext>) {
  registerMessageHandler(bot);
  registerMessageReactionHandler(bot);
  registerMessageReactionCountHandler(bot);
  registerEditedMessageHandler(bot);
  registerMyChatMemberHandler(bot);
}
