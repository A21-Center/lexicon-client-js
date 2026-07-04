import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { LexiconFileWriter } from '../src/files/LexiconFileWriter.js';

describe('LexiconFileWriter', () => {
  it('writes nested json files using pattern', () => {
    const base = mkdtempSync(join(tmpdir(), 'lexicon-client-test-'));
    const writer = new LexiconFileWriter();
    const content = { ui: { label: 'Art' } };
    const encoded = JSON.stringify(content, null, 2);

    const written = writer.write(
      [
        {
          language: 'fr',
          area: 'catalog',
          hash: createHash('sha256').update(encoded).digest('hex'),
          content,
        },
      ],
      {
        base_path: base,
        pattern: '{locale}/{area}.json',
      },
    );

    expect(written).toHaveLength(1);
    expect(existsSync(join(base, 'fr', 'catalog.json'))).toBe(true);
  });

  it('skips unchanged files when hash matches', () => {
    const base = mkdtempSync(join(tmpdir(), 'lexicon-client-test-'));
    mkdirSync(join(base, 'fr'), { recursive: true });
    const content = JSON.stringify({ ui: { label: 'Art' } });
    writeFileSync(join(base, 'fr', 'catalog.json'), content, 'utf8');

    const writer = new LexiconFileWriter();
    const written = writer.write(
      [
        {
          language: 'fr',
          area: 'catalog',
          hash: createHash('sha256').update(content).digest('hex'),
          content: { ui: { label: 'Art' } },
        },
      ],
      {
        base_path: base,
        pattern: '{locale}/{area}.json',
      },
    );

    expect(written).toEqual([]);
  });

  it('reports dry-run paths without writing new files', () => {
    const base = mkdtempSync(join(tmpdir(), 'lexicon-client-test-'));
    const writer = new LexiconFileWriter();

    const written = writer.write(
      [
        {
          language: 'fr',
          area: 'catalog',
          hash: 'abc',
          content: { ui: { label: 'Art' } },
        },
      ],
      {
        base_path: base,
        pattern: '{locale}/{area}.json',
      },
      true,
    );

    expect(written).toHaveLength(1);
    expect(existsSync(join(base, 'fr', 'catalog.json'))).toBe(false);
  });
});
