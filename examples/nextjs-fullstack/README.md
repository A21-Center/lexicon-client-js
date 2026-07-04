# Mode B — Next.js fullstack

Next.js app with API route proxy for "Translate with Lexicon". Secret stays server-side.

## Setup

```bash
npm install @a21-lexicon/lexicon-client
npx lexicon init
```

Add to `.env` (no `NEXT_PUBLIC_` prefix):

```env
LEXICON_API_URL=https://lexicon.a21.com
LEXICON_CLIENT_CODE=hub
LEXICON_PROJECT_CODE=hub
LEXICON_CLIENT_SECRET=lex_sk_live_xxxxxxxx
LEXICON_ENVIRONMENT=production
```

## API route — translate proxy

`app/api/lexicon/translate/route.ts`:

```ts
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
```

## React client component

```ts
export async function translateWithLexicon(payload: Record<string, unknown>) {
  const response = await fetch('/api/lexicon/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Translate request failed');
  }

  const { data } = await response.json();
  window.open(data.editor_url, '_blank');
}
```

## Pull translations

```json
{
  "scripts": {
    "prebuild": "lexicon pull --all"
  }
}
```

## Security

- `@a21-lexicon/lexicon-client` imported only in server code (API routes)
- Never import `LexiconHttpClient` in client components
- Secret in `.env` only, not `NEXT_PUBLIC_*`
