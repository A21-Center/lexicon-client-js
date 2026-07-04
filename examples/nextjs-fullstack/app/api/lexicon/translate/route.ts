import { LexiconHttpClient, loadConfig } from '@a21-lexicon/lexicon-client';
import type { TranslatePayload } from '@a21-lexicon/lexicon-client';

export async function POST(req: Request) {
  const body = (await req.json()) as Omit<TranslatePayload, 'project_code'>;
  const client = new LexiconHttpClient(loadConfig());

  const result = await client.translate({
    project_code: process.env.LEXICON_PROJECT_CODE!,
    ...body,
  });

  return Response.json({ data: result });
}
