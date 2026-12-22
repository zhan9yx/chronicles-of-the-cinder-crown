#!/usr/bin/env node
/**
 * @file scripts/export/compile-motion-program.mjs
 * WP-AC08: CLI entry point for Unified Motion Library v2 Compiler.
 *
 * Compiles canonical `data/motion_library/*.json` + `data/motion_library/v2/*.json`
 * into ONE deterministic, SHA-256-sealed `motion_program.v2.json` written identically
 * to BOTH `godot/data/motion_library/motion_program.v2.json` and
 * `public/data/motion_library/motion_program.v2.json`.
 *
 * Usage:
 *   node scripts/export/compile-motion-program.mjs [--json] [--strict-legacy]
 *   node scripts/export/compile-motion-program.mjs --check [--json]
 *   node scripts/export/compile-motion-program.mjs --help
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import {
  DEFAULT_GODOT_PROGRAM_PATH,
  DEFAULT_MOTION_SOURCE_DIR,
  DEFAULT_PUBLIC_PROGRAM_PATH,
  REPO_ROOT,
  checkCompiledMotionProgram,
  compileMotionProgram,
  writeCompiledMotionProgram,
} from './lib/motion-v2-compiler.mjs';

const __filename = fileURLToPath(import.meta.url);

const USAGE = [
  'Usage: node scripts/export/compile-motion-program.mjs [options]',
  '  --check               Verify both on-disk motion_program.v2.json copies are byte-identical and fresh',
  '  --strict-legacy       Promote v1 legacy migration defects to hard compile errors',
  '  --source-dir <dir>    Override canonical motion source directory (default: data/motion_library)',
  '  --godot-out <path>    Override Godot output path',
  '  --public-out <path>   Override JS Showcase output path',
  '  --json                Emit machine-readable JSON output',
  '  --help                Print usage and exit 0',
].join('\n');

export function runCompileMotionProgramCli(argv = process.argv.slice(2)) {
  const { values } = parseArgs({
    args: argv,
    options: {
      check: { type: 'boolean', default: false },
      'strict-legacy': { type: 'boolean', default: false },
      'source-dir': { type: 'string' },
      'godot-out': { type: 'string' },
      'public-out': { type: 'string' },
      json: { type: 'boolean', default: false },
      help: { type: 'boolean', default: false },
    },
    strict: true,
    allowPositionals: false,
  });

  if (values.help) {
    return { exitCode: 0, stdout: `${USAGE}\n`, stderr: '' };
  }

  const sourceDir = values['source-dir']
    ? path.resolve(values['source-dir'])
    : DEFAULT_MOTION_SOURCE_DIR;
  const godotOut = values['godot-out']
    ? path.resolve(values['godot-out'])
    : DEFAULT_GODOT_PROGRAM_PATH;
  const publicOut = values['public-out']
    ? path.resolve(values['public-out'])
    : DEFAULT_PUBLIC_PROGRAM_PATH;
  const strictLegacy = Boolean(values['strict-legacy']);

  if (values.check) {
    const check = checkCompiledMotionProgram({
      sourceDir,
      godotOut,
      publicOut,
      strictLegacy,
    });
    const summary = {
      mode: 'check',
      ok: check.ok,
      programDigest: check.freshDigest,
      fileSha256: check.freshFileSha256,
      godotBytes: check.godotBytes,
      publicBytes: check.publicBytes,
      godotOut: path.relative(REPO_ROOT, godotOut).replaceAll('\\', '/'),
      publicOut: path.relative(REPO_ROOT, publicOut).replaceAll('\\', '/'),
      issueCount: check.issues.length,
      issues: check.issues,
    };
    const text = `${JSON.stringify(summary, null, 2)}\n`;
    return {
      exitCode: check.ok ? 0 : 1,
      stdout: check.ok ? text : '',
      stderr: check.ok ? '' : text,
    };
  }

  const result = compileMotionProgram({
    sourceDir,
    strictLegacy,
    throwOnError: false,
  });

  if (!result.ok) {
    const failure = {
      mode: 'build',
      ok: false,
      errorCount: result.errors.length,
      errors: result.errors,
    };
    return {
      exitCode: 1,
      stdout: '',
      stderr: `${JSON.stringify(failure, null, 2)}\n`,
    };
  }

  const receipt = writeCompiledMotionProgram(result, { godotOut, publicOut });
  const summary = {
    mode: 'build',
    ok: true,
    programDigest: receipt.programDigest,
    fileSha256: receipt.fileSha256,
    bytesWritten: receipt.bytesWritten,
    godotOut: path.relative(REPO_ROOT, receipt.godotOut).replaceAll('\\', '/'),
    publicOut: path.relative(REPO_ROOT, receipt.publicOut).replaceAll('\\', '/'),
    stats: result.stats,
  };
  return {
    exitCode: 0,
    stdout: `${JSON.stringify(summary, null, 2)}\n`,
    stderr: '',
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  try {
    const res = runCompileMotionProgramCli(process.argv.slice(2));
    if (res.stdout) process.stdout.write(res.stdout);
    if (res.stderr) process.stderr.write(res.stderr);
    process.exitCode = res.exitCode;
  } catch (err) {
    process.stderr.write(`${JSON.stringify({ ok: false, error: err.message }, null, 2)}\n`);
    process.exitCode = 1;
  }
}
