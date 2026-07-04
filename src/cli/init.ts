import { readFileSync, writeFileSync, appendFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

function stubPath(name: string): string {
  return join(packageRoot, 'stubs', name);
}

export function runInit(cwd: string = process.cwd()): void {
  const manifestPath = join(cwd, 'lexicon.json');

  if (!existsSync(manifestPath)) {
    writeFileSync(manifestPath, readFileSync(stubPath('lexicon.json.stub'), 'utf8'), 'utf8');
    console.log('Created lexicon.json');
  } else {
    console.warn('lexicon.json already exists.');
  }

  const envExamplePath = join(cwd, '.env.example');
  const stub = readFileSync(stubPath('env.stub'), 'utf8').trim();

  if (existsSync(envExamplePath)) {
    const contents = readFileSync(envExamplePath, 'utf8');

    if (!contents.includes('LEXICON_API_URL')) {
      appendFileSync(envExamplePath, `\n\n${stub}\n`, 'utf8');
      console.log('Appended Lexicon variables to .env.example');
    }
  } else {
    writeFileSync(envExamplePath, `${stub}\n`, 'utf8');
    console.log('Created .env.example');
  }

  console.log('Set LEXICON_CLIENT_SECRET in .env manually. Never commit secrets.');
}
