import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { LexiconConfig, LexiconManifest, LoadConfigOptions } from '../types/config.js';

const DEFAULT_OUTPUT = {
  base_path: 'public/locales',
  pattern: '{locale}/{area}.json',
  format: 'nested_json' as const,
};

const DEFAULT_HTTP = {
  timeout: 30,
  retry_times: 2,
  retry_sleep_ms: 200,
};

function readManifest(manifestPath: string): LexiconManifest {
  if (!existsSync(manifestPath)) {
    return {};
  }

  const raw = readFileSync(manifestPath, 'utf8');
  const decoded = JSON.parse(raw) as unknown;

  return typeof decoded === 'object' && decoded !== null ? (decoded as LexiconManifest) : {};
}

function envValue(env: NodeJS.ProcessEnv, key: string): string | undefined {
  const value = env[key];

  return value !== undefined && value !== '' ? value : undefined;
}

export function loadConfig(options: LoadConfigOptions = {}): LexiconConfig {
  const cwd = options.cwd ?? process.cwd();
  const env = options.env ?? process.env;
  const manifestPath = options.manifestPath ?? resolve(cwd, 'lexicon.json');
  const manifest = readManifest(manifestPath);

  return {
    api_url: envValue(env, 'LEXICON_API_URL') ?? '',
    client_code: envValue(env, 'LEXICON_CLIENT_CODE') ?? manifest.client ?? '',
    project_code: envValue(env, 'LEXICON_PROJECT_CODE') ?? manifest.project ?? '',
    secret: envValue(env, 'LEXICON_CLIENT_SECRET') ?? '',
    environment:
      envValue(env, 'LEXICON_ENVIRONMENT') ??
      manifest.environment ??
      envValue(env, 'NODE_ENV') ??
      'local',
    languages: manifest.languages ?? [],
    areas: manifest.areas ?? [],
    output: {
      base_path: manifest.output?.base_path ?? DEFAULT_OUTPUT.base_path,
      pattern: manifest.output?.pattern ?? DEFAULT_OUTPUT.pattern,
      format: manifest.output?.format ?? DEFAULT_OUTPUT.format,
    },
    http: {
      timeout: Number(envValue(env, 'LEXICON_HTTP_TIMEOUT') ?? DEFAULT_HTTP.timeout),
      retry_times: Number(envValue(env, 'LEXICON_HTTP_RETRY_TIMES') ?? DEFAULT_HTTP.retry_times),
      retry_sleep_ms: Number(
        envValue(env, 'LEXICON_HTTP_RETRY_SLEEP_MS') ?? DEFAULT_HTTP.retry_sleep_ms,
      ),
    },
    manifest_path: manifestPath,
  };
}

export type { LexiconConfig, LexiconManifest, LoadConfigOptions };
