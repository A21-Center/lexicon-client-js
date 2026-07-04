export interface TranslatePayload {
  project_code: string;
  area_code: string;
  application: string;
  module: string;
  entity_type: string;
  entity_id: string;
  field_name: string;
  source_text: string;
  source_language?: string | null;
  source_url?: string | null;
  metadata?: Record<string, unknown> | null;
}

export interface TranslateResponse {
  status: 'created' | 'existing' | string;
  project_code: string;
  area_code: string;
  key_id: string;
  full_key: string;
  reference_id: string;
  editor_url: string;
  source_text_changed: boolean;
  created: boolean;
}

export interface SyncSourceTextPayload {
  project_code: string;
  application: string;
  module: string;
  entity_type: string;
  entity_id: string;
  field_name: string;
  source_text: string;
}

export interface SyncSourceTextResponse {
  reference_id: string;
  key_id: string;
  full_key: string;
  source_text_changed: boolean;
}

export interface TranslatableReferenceResponse {
  id: string;
  project_code: string;
  full_key: string;
  application: string;
  module: string;
  entity_type: string;
  entity_id: string;
  field_name: string;
  source_url?: string | null;
  metadata?: Record<string, unknown> | null;
  last_source_text?: string | null;
  created_at?: string;
  updated_at?: string;
  translation_key?: Record<string, unknown>;
}
