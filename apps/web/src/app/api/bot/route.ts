import { bot } from '@/lib/bot';
import { webhookCallback } from 'grammy';

// Keep this route on the Node.js runtime for grammY.
export const runtime = 'nodejs';

export const POST = webhookCallback(bot, 'std/http');
