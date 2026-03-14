import { Bot } from "grammy";
import { NextRequest, NextResponse } from "next/server";

const bot = new Bot(process.env.BOT_TOKEN!);

bot.on("message", (ctx) => {
  const { from } = ctx;
  const name = from
    ? `${from.first_name}${from.last_name ? ` ${from.last_name}` : ""}${from.username ? ` (@${from.username})` : ""}`
    : "unknown";
  console.log(`[Bot] Message from ${name} (id: ${from?.id}):`, ctx.message.text ?? "(no text)");
});

export async function POST(req: NextRequest) {
  const update = await req.json();
  await bot.handleUpdate(update);
  return NextResponse.json({ ok: true });
}
