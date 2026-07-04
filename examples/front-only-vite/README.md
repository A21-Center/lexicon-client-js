# Mode A — Front-only (Vite + React)

React SPA without a backend. Translations are pulled at **build time** via CI or local dev, then served as static JSON.

## Setup

```bash
npm install -D @a21-lexicon/lexicon-client
npx lexicon init
```

## lexicon.json

```json
{
  "client": "gallery",
  "project": "gallery",
  "languages": ["fr", "en"],
  "areas": ["catalog"],
  "output": {
    "base_path": "public/locales",
    "pattern": "{locale}/{area}.json"
  }
}
```

## package.json scripts

```json
{
  "scripts": {
    "lexicon:pull": "lexicon pull --all",
    "prebuild": "lexicon pull --all",
    "build": "vite build",
    "dev": "vite"
  }
}
```

## CI (GitHub Actions)

```yaml
- run: npx lexicon pull --all
  env:
    LEXICON_API_URL: ${{ secrets.LEXICON_API_URL }}
    LEXICON_CLIENT_CODE: gallery
    LEXICON_PROJECT_CODE: gallery
    LEXICON_CLIENT_SECRET: ${{ secrets.LEXICON_CLIENT_SECRET }}
- run: npm run build
```

## React — load translations (no secret)

```ts
export async function loadCatalog(locale: string) {
  const response = await fetch(`/locales/${locale}/catalog.json`);

  if (!response.ok) {
    throw new Error(`Failed to load catalog for ${locale}`);
  }

  return response.json();
}
```

## Security

- Secret only in CI secrets or local `.env` used by `lexicon pull`
- Never use `VITE_LEXICON_*` env vars for the secret
- Browser never calls Lexicon API directly
