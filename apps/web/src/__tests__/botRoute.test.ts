import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => {
  const mockBot = {
    init: vi.fn(async () => undefined),
    handleUpdate: vi.fn(async () => undefined),
  };

  return {
    mockBot,
    createBot: vi.fn(() => mockBot),
  };
});

vi.mock('@/lib/bot', () => ({
  createBot: mocks.createBot,
}));

function createWebhookRequest(update: unknown) {
  return new Request('http://localhost/api/bot', {
    method: 'POST',
    body: JSON.stringify(update),
  }) as never;
}

describe('/api/bot route', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    mocks.mockBot.init.mockImplementation(async () => undefined);
    process.env.BOT_TOKEN = 'test-token';
  });

  afterEach(() => {
    delete process.env.BOT_TOKEN;
  });

  it('initializes once at module load and handles webhook updates', async () => {
    const { POST } = await import('@/app/api/bot/route');
    const firstUpdate = { update_id: 100 };
    const secondUpdate = { update_id: 101 };

    await POST(createWebhookRequest(firstUpdate));
    await POST(createWebhookRequest(secondUpdate));

    expect(mocks.createBot).toHaveBeenCalledTimes(1);
    expect(mocks.mockBot.init).toHaveBeenCalledTimes(1);
    expect(mocks.mockBot.handleUpdate).toHaveBeenNthCalledWith(1, firstUpdate);
    expect(mocks.mockBot.handleUpdate).toHaveBeenNthCalledWith(2, secondUpdate);
  });

  it('propagates initialization errors from bot.init', async () => {
    const initError = new Error('temporary init failure');
    const update = { update_id: 200 };

    mocks.mockBot.init.mockRejectedValueOnce(initError);
    const { POST } = await import('@/app/api/bot/route');

    await expect(POST(createWebhookRequest(update))).rejects.toThrow(
      'temporary init failure',
    );

    expect(mocks.mockBot.init).toHaveBeenCalledTimes(1);
    expect(mocks.mockBot.handleUpdate).not.toHaveBeenCalled();
  });
});
