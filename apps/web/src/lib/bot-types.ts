import type { Bot as GrammyBot, Context, LazySessionFlavor } from 'grammy';

import type { SessionData } from '@/lib/grammy-session-data';

export type BotContext = Context & LazySessionFlavor<SessionData>;

export type Bot = GrammyBot<BotContext>;
