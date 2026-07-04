# @a21-lexicon/lexicon-client

Node/TypeScript client for **Lexicon** — pull translation JSON exports from a central Lexicon server and call the integration API from your backend.

## Requirements

- Node.js 18+

## Install

```bash
npm install @a21-lexicon/lexicon-client
# or as devDependency for front-only CI pull
npm install -D @a21-lexicon/lexicon-client
```

## Configuration

Add to `.env` (never commit real secrets):

```env
LEXICON_API_URL=https://lexicon.a21.com
LEXICON_CLIENT_CODE=hub
LEXICON_PROJECT_CODE=hub
LEXICON_CLIENT_SECRET=lex_sk_live_xxxxxxxx
LEXICON_ENVIRONMENT=production
```

Optional manifest at project root: `lexicon.json` (no secret in this file).

```bash
npx lexicon init
```

## Commands

| Command | Description |
|---------|-------------|
| `npx lexicon init` | Create `lexicon.json` + append `.env.example` |
| `npx lexicon status` | Check server connection and project metadata |
| `npx lexicon export` | Request export bundle from server |
| `npx lexicon pull` | Export + write JSON files locally |

Examples:

```bash
npx lexicon status
npx lexicon pull --all
npx lexicon pull --lang=fr --area=catalog --only-approved --dry-run
```

## SDK usage

```ts
import { LexiconHttpClient, loadConfig } from '@a21-lexicon/lexicon-client';

const client = new LexiconHttpClient(loadConfig());

const status = await client.status();
const bundle = await client.export({
  project_code: 'hub',
  languages: ['fr'],
  areas: ['catalog'],
  only_approved: true,
});

const translate = await client.translate({
  project_code: 'hub',
  area_code: 'classifications',
  application: 'hub',
  module: 'classifications',
  entity_type: 'category',
  entity_id: '123',
  field_name: 'title',
  source_text: 'الرسم',
});
```

## Security

- Keep `LEXICON_CLIENT_SECRET` server-side only (`.env`, CI secrets, API routes).
- Never expose the secret to the browser or `VITE_*` / `NEXT_PUBLIC_*` env vars.
- Rotate or revoke clients from the Lexicon admin API when compromised.

## Documentation

See the Lexicon server docs:

- `docs/client-package-js.md` — usage (Mode A front-only, Mode B fullstack)
- `docs/publish-npm.md` — publish on npm registry
- `docs/client-package.md` — PHP Laravel package
- `docs/integration-api.md` — Integration API contract

## Examples

- `examples/front-only-vite/` — CI pull + static JSON (no backend)
- `examples/nextjs-fullstack/` — API route proxy + SDK

## License

MIT
