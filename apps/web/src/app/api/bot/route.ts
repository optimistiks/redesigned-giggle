import { createBot } from '@/lib/bot';
import { NextRequest, NextResponse } from 'next/server';

const { BOT_TOKEN } = process.env;
if (!BOT_TOKEN) {
  throw new Error('BOT_TOKEN environment variable is not set');
}

const bot = createBot(BOT_TOKEN);
const botReady = bot.init();

export async function POST(req: NextRequest) {
  const update = await req.json();
  await botReady;
  await bot.handleUpdate(update);
  return NextResponse.json({ ok: true });
}
