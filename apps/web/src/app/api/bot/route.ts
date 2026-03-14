import { Bot } from "grammy";
import { NextRequest, NextResponse } from "next/server";

let bot: Bot | null = null;

function getBot(): Bot {
  if (bot) return bot;

  const token = process.env.BOT_TOKEN;
  if (!token) {
    throw new Error("BOT_TOKEN environment variable is not set");
  }

  bot = new Bot(token);

  bot.on("message", (ctx) => {
    const { from } = ctx;
    const name = from
      ? `${from.first_name}${from.last_name ? ` ${from.last_name}` : ""}${from.username ? ` (@${from.username})` : ""}`
      : "unknown";
    console.log(`[Bot] Message from ${name} (id: ${from?.id}):`, ctx.message.text ?? "(no text)");
  });

  return bot;
}

export async function POST(req: NextRequest) {
  const update = await req.json();
  await getBot().handleUpdate(update);
  return NextResponse.json({ ok: true });
}
