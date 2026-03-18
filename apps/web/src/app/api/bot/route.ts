import { createBot } from '@/lib/bot';
import { NextRequest, NextResponse } from 'next/server';

const { BOT_TOKEN } = process.env;
if (!BOT_TOKEN) {
  throw new Error('BOT_TOKEN environment variable is not set');
}

const bot = createBot(BOT_TOKEN);
let botInitPromise: Promise<void> | null = null;

async function ensureBotInitialized() {
  if (bot.isInited()) {
    return;
  }

  if (!botInitPromise) {
    botInitPromise = bot.init().catch((error) => {
      // Allow retry if init fails due to temporary network/API issues.
      botInitPromise = null;
      throw error;
    });
  }

  await botInitPromise;
}

export async function POST(req: NextRequest) {
  const update = await req.json();
  await ensureBotInitialized();
  await bot.handleUpdate(update);
  return NextResponse.json({ ok: true });
}
