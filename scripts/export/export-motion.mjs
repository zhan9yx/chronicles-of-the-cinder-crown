#!/usr/bin/env node
/**
 * @file scripts/export/export-motion.mjs
 * Session 0 M3 Wave 311B: Motion Contract & Body Capability Fixture Exporter.
 *
 * Reads real CreatureVocabulary, ActivityMatrix, BodyBindings, FamilyBindings,
 * ReviewedMotionFits, and src/content/packs/** (read-only), compiles all 49 family
 * cards + Turn 25 motionProfile/motionFit contracts + positive/negative vectors,
 * and writes canonical `rust/seed_core/fixtures/native/311b.json`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildMotionExportBundle,
  canonicalJson,
  sha256Hex,
} from './lib/motion-contract.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';
export const DEFAULT_OUTPUT_PATH = path.join(
  REPO_ROOT,
  'rust',
  'seed_core',
  'fixtures',
  'native',
  '311b.json'
);

export function createMotionFixturePayload(repoRoot = REPO_ROOT) {
  const bundle = buildMotionExportBundle(repoRoot);
  const corePayload = {
    ticket: '311B',
    baseSha: BASELINE_SHA,
    ...bundle,
  };
  const digest = sha256Hex(canonicalJson(corePayload));
  return {
    ...corePayload,
    sha256: digest,
  };
}

export function writeMotionFixture(outputPath = DEFAULT_OUTPUT_PATH, repoRoot = REPO_ROOT) {
  const payload = createMotionFixturePayload(repoRoot);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return payload;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outIdx = process.argv.indexOf('--out');
  const outPath = outIdx >= 0 && process.argv[outIdx + 1]
    ? path.resolve(process.argv[outIdx + 1])
    : DEFAULT_OUTPUT_PATH;
  const payload = writeMotionFixture(outPath, REPO_ROOT);
  console.log(
    JSON.stringify({
      ticket: payload.ticket,
      output: path.relative(REPO_ROOT, outPath),
      familyCards: payload.familyCards.length,
      packMotionProfilesCount: payload.packMotionProfilesCount,
      sha256: payload.sha256,
    })
  );
}
