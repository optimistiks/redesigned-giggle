import { Bot } from 'grammy';

export function createBot(token: string) {
  const bot = new Bot(token);

  bot.command('start', (ctx) => ctx.reply('Welcome! Up and running.'));
  bot.on('message', (ctx) => ctx.reply('Got another message!'));

  return bot;
}
