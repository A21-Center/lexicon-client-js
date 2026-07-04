import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config/loadConfig.js';
import { LexiconManifestReader } from '../src/manifest/LexiconManifestReader.js';

describe('LexiconManifestReader', () => {
  it('merges manifest output with env config', () => {
    const dir = mkdtempSync(join(tmpdir(), 'lexicon-manifest-'));
    const manifestPath = join(dir, 'lexicon.json');

    writeFileSync(
      manifestPath,
      JSON.stringify({
        client: 'hub',
        project: 'hub',
        languages: ['fr'],
        areas: ['catalog'],
        output: {
          pattern: '{locale}/{area}.json',
          format: 'nested_json',
        },
      }),
      'utf8',
    );

    const base = loadConfig({
      cwd: dir,
      manifestPath,
      env: {
        LEXICON_API_URL: 'https://lexicon.test',
        LEXICON_CLIENT_SECRET: 'lex_sk_live_testsecret12',
      },
    });

    const merged = new LexiconManifestReader(manifestPath).mergedConfig(base);

    expect(merged.client_code).toBe('hub');
    expect(merged.languages).toEqual(['fr']);
    expect(merged.output.format).toBe('nested_json');
  });
});

describe('loadConfig', () => {
  it('uses defaults for output and http', () => {
    const config = loadConfig({ cwd: '/tmp', env: {} });

    expect(config.output.base_path).toBe('public/locales');
    expect(config.output.pattern).toBe('{locale}/{area}.json');
    expect(config.http.timeout).toBe(30);
  });
});
