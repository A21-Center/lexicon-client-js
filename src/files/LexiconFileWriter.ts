import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve, isAbsolute } from 'node:path';
import type { LexiconExportFile } from '../types/export.js';
import type { LexiconOutputConfig } from '../types/config.js';

export class LexiconFileWriter {
  write(
    files: LexiconExportFile[],
    outputConfig: LexiconOutputConfig,
    dryRun = false,
    force = false,
    cwd: string = process.cwd(),
  ): string[] {
    const basePath = this.resolveBasePath(outputConfig, cwd);
    const pattern = outputConfig.pattern ?? '{locale}/{area}.json';
    const written: string[] = [];

    for (const file of files) {
      const relativePath = pattern
        .replace('{locale}', file.language)
        .replace('{area}', file.area);

      const absolutePath = join(basePath, ...relativePath.split('/'));
      const encoded = JSON.stringify(file.content ?? {}, null, 2);

      if (!force && existsSync(absolutePath)) {
        const existingHash = createHash('sha256')
          .update(readFileSync(absolutePath, 'utf8'))
          .digest('hex');

        if (existingHash === (file.hash ?? null)) {
          continue;
        }
      }

      if (dryRun) {
        written.push(absolutePath);
        continue;
      }

      mkdirSync(dirname(absolutePath), { recursive: true });
      writeFileSync(absolutePath, encoded, 'utf8');
      written.push(absolutePath);
    }

    return written;
  }

  private resolveBasePath(outputConfig: LexiconOutputConfig, cwd: string): string {
    const configured = outputConfig.base_path ?? 'public/locales';

    if (isAbsolute(configured)) {
      return configured.replace(/[/\\]+$/, '');
    }

    return resolve(cwd, configured).replace(/[/\\]+$/, '');
  }
}
