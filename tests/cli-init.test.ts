import { mkdtempSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { runInit } from '../src/cli/init.js';

describe('runInit', () => {
  it('creates lexicon.json and .env.example stubs', () => {
    const cwd = mkdtempSync(join(tmpdir(), 'lexicon-init-'));

    runInit(cwd);

    expect(existsSync(join(cwd, 'lexicon.json'))).toBe(true);
    expect(existsSync(join(cwd, '.env.example'))).toBe(true);
    expect(readFileSync(join(cwd, '.env.example'), 'utf8')).toContain('LEXICON_API_URL');
  });
});
