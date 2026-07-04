import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { LexiconConfig, LexiconManifest } from '../types/config.js';

export class LexiconManifestReader {
  constructor(private readonly manifestPath: string) {}

  static fromCwd(cwd: string = process.cwd()): LexiconManifestReader {
    return new LexiconManifestReader(resolve(cwd, 'lexicon.json'));
  }

  read(): LexiconManifest {
    if (!existsSync(this.manifestPath)) {
      return {};
    }

    const raw = readFileSync(this.manifestPath, 'utf8');
    const decoded = JSON.parse(raw) as unknown;

    return typeof decoded === 'object' && decoded !== null ? (decoded as LexiconManifest) : {};
  }

  mergedConfig(base: LexiconConfig): LexiconConfig {
    const manifest = this.read();

    return {
      ...base,
      client_code: base.client_code || manifest.client || '',
      project_code: base.project_code || manifest.project || '',
      environment: base.environment || manifest.environment || 'local',
      languages: manifest.languages ?? base.languages,
      areas: manifest.areas ?? base.areas,
      output: {
        ...base.output,
        ...(manifest.output ?? {}),
      },
    };
  }
}
