import type { Bot } from '@/layers/shared/bot/bot-types';
import { editedMessageMiddleware } from '@/layers/features/edit-headsup';
import { greetingMiddleware } from '@/layers/features/greeting';
import { myChatMemberMiddleware } from '@/layers/features/member-status';
import { streamCommandMiddleware } from '@/layers/features/stream-demo';
import {
  messageReactionCountMiddleware,
  messageReactionMiddleware,
} from '@/layers/features/track-reactions';

export function registerBotHandlers(bot: Bot) {
  bot.on('message', streamCommandMiddleware);
  bot.on('message', greetingMiddleware);
  bot.on('message_reaction', messageReactionMiddleware);
  bot.on('message_reaction_count', messageReactionCountMiddleware);
  bot.on('edited_message', editedMessageMiddleware);
  bot.on('my_chat_member', myChatMemberMiddleware);
}
