export interface LexiconExportRequest {
  project_code: string;
  environment?: string;
  languages?: string[];
  areas?: string[];
  format?: 'nested_json' | 'flat_json' | string;
  only_approved?: boolean;
}

export interface LexiconExportFile {
  language: string;
  area: string;
  path: string;
  hash: string;
  items_count?: number;
  missing_count?: number;
  content: Record<string, unknown>;
}

export interface LexiconExportResponse {
  export_id: string | number;
  client: string;
  project: string;
  environment: string;
  format: string;
  files: LexiconExportFile[];
}
