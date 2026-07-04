import type { LexiconConfig } from '../types/config.js';
import type { LexiconExportRequest, LexiconExportResponse } from '../types/export.js';
import type {
  SyncSourceTextPayload,
  SyncSourceTextResponse,
  TranslatePayload,
  TranslateResponse,
  TranslatableReferenceResponse,
} from '../types/integration.js';
import type { LexiconStatusResponse } from '../types/status.js';

export class LexiconConfigurationError extends Error {
  constructor(key: string) {
    super(`Missing Lexicon configuration: ${key}`);
    this.name = 'LexiconConfigurationError';
  }
}

export class LexiconHttpError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = 'LexiconHttpError';
  }
}

type RequestConfig = Pick<LexiconConfig, 'api_url' | 'client_code' | 'project_code' | 'secret' | 'environment' | 'http'>;

export class LexiconHttpClient {
  constructor(private readonly config: RequestConfig) {}

  async status(): Promise<LexiconStatusResponse> {
    return this.request<LexiconStatusResponse>('GET', '/client/status');
  }

  async export(payload: LexiconExportRequest): Promise<LexiconExportResponse> {
    return this.request<LexiconExportResponse>('POST', '/client/export', payload);
  }

  async translate(payload: TranslatePayload): Promise<TranslateResponse> {
    return this.request<TranslateResponse>('POST', '/integrations/translate', payload);
  }

  async syncSourceText(payload: SyncSourceTextPayload): Promise<SyncSourceTextResponse> {
    return this.request<SyncSourceTextResponse>('POST', '/integrations/sync-source-text', payload);
  }

  async getReference(referenceId: string): Promise<TranslatableReferenceResponse> {
    return this.request<TranslatableReferenceResponse>(
      'GET',
      `/integrations/references/${encodeURIComponent(referenceId)}`,
    );
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    this.assertConfigured();

    const url = `${this.config.api_url.replace(/\/+$/, '')}/api/lexicon${path}`;
    let lastError: unknown;

    for (let attempt = 0; attempt <= this.config.http.retry_times; attempt++) {
      try {
        const response = await fetch(url, {
          method,
          headers: {
            'X-Lexicon-Client': this.config.client_code,
            'X-Lexicon-Project': this.config.project_code,
            'X-Lexicon-Environment': this.config.environment,
            Authorization: `Bearer ${this.config.secret}`,
            Accept: 'application/json',
            ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
          },
          body: body !== undefined ? JSON.stringify(body) : undefined,
          signal: AbortSignal.timeout(this.config.http.timeout * 1000),
        });

        const parsed = (await response.json().catch(() => null)) as
          | { data?: T; message?: string }
          | null;

        if (!response.ok) {
          const message =
            parsed?.message ??
            `Lexicon API request failed with status ${response.status}`;

          if (response.status >= 500 && attempt < this.config.http.retry_times) {
            await this.sleep(this.config.http.retry_sleep_ms);
            continue;
          }

          throw new LexiconHttpError(message, response.status, parsed);
        }

        if (!parsed || parsed.data === undefined) {
          throw new LexiconHttpError('Lexicon API response missing data envelope', response.status, parsed);
        }

        return parsed.data;
      } catch (error) {
        lastError = error;

        if (
          error instanceof LexiconHttpError ||
          attempt >= this.config.http.retry_times
        ) {
          throw error;
        }

        await this.sleep(this.config.http.retry_sleep_ms);
      }
    }

    throw lastError;
  }

  private assertConfigured(): void {
    for (const key of ['api_url', 'client_code', 'project_code', 'secret'] as const) {
      if (!this.config[key]) {
        throw new LexiconConfigurationError(key);
      }
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
