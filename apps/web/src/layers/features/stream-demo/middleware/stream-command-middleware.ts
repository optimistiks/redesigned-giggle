import type { Filter, Middleware } from 'grammy';

import type { BotContext } from '@/layers/shared/bot/bot-types';

/** PoC: stream plain text like https://github.com/grammyjs/stream#quickstart */
export const streamCommandMiddleware: Middleware<
  Filter<BotContext, 'message'>
> = async (ctx, next) => {
  if (!ctx.hasCommand('stream')) {
    await next();
    return;
  }

  async function* slowText() {
    yield 'This i';
    await new Promise((r) => setTimeout(r, 1000));
    yield 's some sl';
    await new Promise((r) => setTimeout(r, 1000));
    yield 'owly gene';
    await new Promise((r) => setTimeout(r, 1000));
    yield 'rated text';
  }

  await ctx.replyWithStream(slowText());
};
