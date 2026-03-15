import { Bot } from 'grammy';

export function createBot(token: string) {
  const bot = new Bot(token);

  bot.on('message', async (ctx) => {
    const { from } = ctx;
    const name = from
      ? `${from.first_name}${from.last_name ? ` ${from.last_name}` : ''}${from.username ? ` (@${from.username})` : ''}`
      : 'unknown';
    await ctx.reply(
      `Hello, ${name}! You said: ${ctx.message.text ?? '(no text)'}`,
    );
  });

  return bot;
}
