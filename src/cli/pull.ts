import { loadConfig } from '../config/loadConfig.js';
import { LexiconFileWriter } from '../files/LexiconFileWriter.js';
import { LexiconHttpClient } from '../http/LexiconHttpClient.js';
import { LexiconManifestReader } from '../manifest/LexiconManifestReader.js';

export interface PullCommandOptions {
  lang?: string[];
  area?: string[];
  all?: boolean;
  onlyApproved?: boolean;
  format?: string;
  dryRun?: boolean;
  force?: boolean;
}

export async function runPull(
  options: PullCommandOptions = {},
  cwd: string = process.cwd(),
): Promise<number> {
  const base = loadConfig({ cwd });
  const config = LexiconManifestReader.fromCwd(cwd).mergedConfig(base);
  const client = new LexiconHttpClient(config);
  const fileWriter = new LexiconFileWriter();

  const languages = options.all
    ? config.languages
    : options.lang?.length
      ? options.lang
      : config.languages;
  const areas = options.all
    ? config.areas
    : options.area?.length
      ? options.area
      : config.areas;
  const format = options.format ?? config.output.format;

  try {
    const result = await client.export({
      project_code: config.project_code,
      environment: config.environment,
      languages,
      areas,
      format,
      only_approved: options.onlyApproved ?? false,
    });

    const written = fileWriter.write(
      result.files ?? [],
      config.output,
      options.dryRun ?? false,
      options.force ?? false,
      cwd,
    );

    if (options.dryRun) {
      console.log('Dry run — files that would be written:');
    } else {
      console.log('Pull completed — files written:');
    }

    for (const path of written) {
      console.log(` - ${path}`);
    }

    if (written.length === 0) {
      console.warn('No files changed.');
    }

    return 0;
  } catch (error) {
    console.error(`Lexicon pull failed: ${error instanceof Error ? error.message : String(error)}`);

    return 1;
  }
}
