import { loadConfig } from '../config/loadConfig.js';
import { LexiconHttpClient } from '../http/LexiconHttpClient.js';
import { LexiconManifestReader } from '../manifest/LexiconManifestReader.js';

export interface ExportCommandOptions {
  lang?: string[];
  area?: string[];
  onlyApproved?: boolean;
  format?: string;
}

export async function runExport(
  options: ExportCommandOptions = {},
  cwd: string = process.cwd(),
): Promise<number> {
  const base = loadConfig({ cwd });
  const config = LexiconManifestReader.fromCwd(cwd).mergedConfig(base);
  const client = new LexiconHttpClient(config);

  const languages = options.lang?.length ? options.lang : config.languages;
  const areas = options.area?.length ? options.area : config.areas;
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

    console.log(
      `Export ${result.export_id} completed with ${result.files?.length ?? 0} files.`,
    );

    return 0;
  } catch (error) {
    console.error(`Lexicon export failed: ${error instanceof Error ? error.message : String(error)}`);

    return 1;
  }
}
