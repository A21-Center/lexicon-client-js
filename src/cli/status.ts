import { loadConfig } from '../config/loadConfig.js';
import { LexiconHttpClient } from '../http/LexiconHttpClient.js';
import { LexiconManifestReader } from '../manifest/LexiconManifestReader.js';

export async function runStatus(cwd: string = process.cwd()): Promise<number> {
  const base = loadConfig({ cwd });
  const config = LexiconManifestReader.fromCwd(cwd).mergedConfig(base);
  const client = new LexiconHttpClient(config);

  try {
    const status = await client.status();

    console.log('Connected to Lexicon');
    console.log(`Client: ${status.client ?? config.client_code}`);
    console.log(`Project: ${status.project ?? config.project_code}`);
    console.log(`Environment: ${status.environment ?? config.environment}`);

    if (status.languages?.length) {
      console.log(`Languages: ${status.languages.map((language) => language.code).join(', ')}`);
    }

    if (status.areas?.length) {
      console.log(`Areas: ${status.areas.map((area) => area.code).join(', ')}`);
    }

    if (status.last_export) {
      console.log(
        `Last export: ${status.last_export.id ?? 'n/a'} (${status.last_export.status ?? 'unknown'})`,
      );
    }

    return 0;
  } catch (error) {
    console.error(`Lexicon connection failed: ${error instanceof Error ? error.message : String(error)}`);

    return 1;
  }
}
