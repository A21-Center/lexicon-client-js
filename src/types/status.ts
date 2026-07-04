export interface LexiconLanguageSummary {
  code: string;
  name: string;
  type: string;
}

export interface LexiconAreaSummary {
  id: string;
  code: string;
  name: string;
}

export interface LexiconLastExportSummary {
  id: string;
  status: string;
  format: string;
  created_at: string;
}

export interface LexiconStatusResponse {
  connected: boolean;
  client: string;
  project: string;
  environment: string;
  languages: LexiconLanguageSummary[];
  areas: LexiconAreaSummary[];
  last_export: LexiconLastExportSummary | null;
}
