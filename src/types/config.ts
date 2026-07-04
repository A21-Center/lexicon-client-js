export interface LexiconOutputConfig {
  base_path?: string;
  pattern?: string;
  format?: 'nested_json' | 'flat_json' | string;
}

export interface LexiconManifest {
  client?: string;
  project?: string;
  environment?: string;
  default_locale?: string;
  languages?: string[];
  areas?: string[];
  output?: LexiconOutputConfig;
}

export interface LexiconHttpConfig {
  timeout?: number;
  retry_times?: number;
  retry_sleep_ms?: number;
}

export interface LexiconConfig {
  api_url: string;
  client_code: string;
  project_code: string;
  secret: string;
  environment: string;
  languages: string[];
  areas: string[];
  output: Required<Pick<LexiconOutputConfig, 'base_path' | 'pattern' | 'format'>>;
  http: Required<LexiconHttpConfig>;
  manifest_path: string;
}

export interface LoadConfigOptions {
  cwd?: string;
  manifestPath?: string;
  env?: NodeJS.ProcessEnv;
}
