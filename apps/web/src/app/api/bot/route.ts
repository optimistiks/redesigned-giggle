import { getBot } from '@/lib/bot';
import { env } from '@/lib/env';
import { webhookCallback } from 'grammy';

let postHandler: ((req: Request) => Promise<Response>) | undefined;

export const POST = async (req: Request): Promise<Response> => {
  if (postHandler === undefined) {
    const bot = await getBot();
    postHandler = webhookCallback(bot, 'std/http', {
      secretToken: env.BOT_WEBHOOK_SECRET,
    }) as (request: Request) => Promise<Response>;
  }
  return postHandler(req);
};
