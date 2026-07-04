#!/usr/bin/env node
import { Command } from 'commander';
import { runInit } from './init.js';
import { runStatus } from './status.js';
import { runExport } from './export.js';
import { runPull } from './pull.js';

export function createCliProgram(): Command {
  const program = new Command();

  program
    .name('lexicon')
    .description('Lexicon client CLI — pull translation JSON exports from a central Lexicon server')
    .version('1.0.0');

  program
    .command('init')
    .description('Create lexicon.json and append Lexicon variables to .env.example')
    .action(() => {
      runInit();
    });

  program
    .command('status')
    .description('Check Lexicon server connectivity and project metadata')
    .action(async () => {
      const code = await runStatus();
      process.exitCode = code;
    });

  program
    .command('export')
    .description('Request an export bundle from the Lexicon server')
    .option('--lang <code...>', 'Target language codes')
    .option('--area <code...>', 'Area codes')
    .option('--only-approved', 'Export only approved translations', false)
    .option('--format <format>', 'Export format', 'nested_json')
    .action(async (options: { lang?: string[]; area?: string[]; onlyApproved: boolean; format: string }) => {
      const code = await runExport({
        lang: options.lang,
        area: options.area,
        onlyApproved: options.onlyApproved,
        format: options.format,
      });
      process.exitCode = code;
    });

  program
    .command('pull')
    .description('Pull translation files from Lexicon and write them locally')
    .option('--lang <code...>', 'Target language codes')
    .option('--area <code...>', 'Area codes')
    .option('--all', 'Use all manifest languages and areas', false)
    .option('--only-approved', 'Export only approved translations', false)
    .option('--format <format>', 'Export format')
    .option('--dry-run', 'Show files without writing', false)
    .option('--force', 'Write even when hash is unchanged', false)
    .action(
      async (options: {
        lang?: string[];
        area?: string[];
        all: boolean;
        onlyApproved: boolean;
        format?: string;
        dryRun: boolean;
        force: boolean;
      }) => {
        const code = await runPull({
          lang: options.lang,
          area: options.area,
          all: options.all,
          onlyApproved: options.onlyApproved,
          format: options.format,
          dryRun: options.dryRun,
          force: options.force,
        });
        process.exitCode = code;
      },
    );

  return program;
}

export function runCli(argv: string[] = process.argv): void {
  createCliProgram().parse(argv);
}
