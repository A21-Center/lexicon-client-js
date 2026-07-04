import { describe, expect, it, vi, afterEach } from 'vitest';
import { LexiconHttpClient, LexiconConfigurationError, LexiconHttpError } from '../src/http/LexiconHttpClient.js';

const config = {
  api_url: 'https://lexicon.test',
  client_code: 'hub',
  project_code: 'hub',
  secret: 'lex_sk_live_testsecret12',
  environment: 'local',
  http: {
    timeout: 30,
    retry_times: 2,
    retry_sleep_ms: 1,
  },
};

describe('LexiconHttpClient', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('throws when configuration is missing', async () => {
    const client = new LexiconHttpClient({ ...config, secret: '' });

    await expect(client.status()).rejects.toBeInstanceOf(LexiconConfigurationError);
  });

  it('sends auth headers and parses data envelope', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ data: { connected: true, client: 'hub' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const client = new LexiconHttpClient(config);
    const status = await client.status();

    expect(status.connected).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://lexicon.test/api/lexicon/client/status',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Authorization: 'Bearer lex_sk_live_testsecret12',
          'X-Lexicon-Client': 'hub',
          'X-Lexicon-Project': 'hub',
          'X-Lexicon-Environment': 'local',
        }),
      }),
    );
  });

  it('retries server errors then succeeds', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Server error' }), { status: 500 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: { export_id: 1, files: [] } }), { status: 200 }),
      );

    const client = new LexiconHttpClient(config);
    const result = await client.export({ project_code: 'hub' });

    expect(result.export_id).toBe(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('throws LexiconHttpError on client errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ message: 'Unauthorized' }), { status: 401 }),
    );

    const client = new LexiconHttpClient(config);

    await expect(client.status()).rejects.toBeInstanceOf(LexiconHttpError);
  });
});
