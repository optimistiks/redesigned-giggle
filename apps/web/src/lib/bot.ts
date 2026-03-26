import { createBot } from '@/lib/create-bot';
import { env } from '@/lib/env';

export { createBot } from '@/lib/create-bot';
export type { BotContext } from '@/lib/bot-types';

export const bot = createBot(env.BOT_TOKEN);
