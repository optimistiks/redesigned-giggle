import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => {
  let inited = false;
  const mockBot = {
    isInited: vi.fn(() => inited),
    init: vi.fn(async () => {
      inited = true;
    }),
    handleUpdate: vi.fn(async () => undefined),
  };

  return {
    getInited: () => inited,
    setInited: (value: boolean) => {
      inited = value;
    },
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
    mocks.setInited(false);
    mocks.mockBot.isInited.mockImplementation(() => mocks.getInited());
    mocks.mockBot.init.mockImplementation(async () => {
      mocks.setInited(true);
    });
    process.env.BOT_TOKEN = 'test-token';
  });

  afterEach(() => {
    delete process.env.BOT_TOKEN;
  });

  it('initializes once before handling webhook updates', async () => {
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

  it('retries bot initialization after an init failure', async () => {
    const { POST } = await import('@/app/api/bot/route');
    const initError = new Error('temporary init failure');
    const firstUpdate = { update_id: 200 };
    const secondUpdate = { update_id: 201 };

    mocks.mockBot.init
      .mockRejectedValueOnce(initError)
      .mockImplementationOnce(async () => {
        mocks.setInited(true);
      });

    await expect(POST(createWebhookRequest(firstUpdate))).rejects.toThrow(
      'temporary init failure',
    );

    await expect(POST(createWebhookRequest(secondUpdate))).resolves.toBeInstanceOf(
      Response,
    );

    expect(mocks.mockBot.init).toHaveBeenCalledTimes(2);
    expect(mocks.mockBot.handleUpdate).toHaveBeenCalledTimes(1);
    expect(mocks.mockBot.handleUpdate).toHaveBeenCalledWith(secondUpdate);
  });
});
