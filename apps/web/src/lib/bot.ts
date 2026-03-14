import { Bot } from "grammy";

export function createBot(token: string) {
  const bot = new Bot(token);

  bot.on("message", (ctx) => {
    const { from } = ctx;
    const name = from
      ? `${from.first_name}${from.last_name ? ` ${from.last_name}` : ""}${from.username ? ` (@${from.username})` : ""}`
      : "unknown";
    console.log(`[Bot] Message from ${name} (id: ${from?.id}):`, ctx.message.text ?? "(no text)");
  });

  return bot;
}
