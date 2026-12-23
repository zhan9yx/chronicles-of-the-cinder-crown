#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { verifyAssetDropIn } from './lib/asset-dropin.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const usage = `Usage: node scripts/engineering/check-asset-dropin.mjs --manifest <file> --godot-receipt <file>
  [--build-dir dist-pages] [--zip <file> --zip-sha256 <digest> [--zip-manifest <member>]]

The version-1 manifest contains assignedIds and entries. Each entry specifies id, category,
packId, sourceModule and sourceSha256. Use nonphysicalSystem only for a production Effect,
UI or Data route. If the source is stored at a different path in the ZIP, provide zipSource.
Physical entries may set worldPlacement to fix the seed or context for the Godot catalog picker.

Build the current showcase and produce the Godot receipt before checking delivery.
The checker is read-only and exits with status 1 if any required evidence fails.`;

try {
  const { values } = parseArgs({ options: {
    help: { type: 'boolean', short: 'h' },
    manifest: { type: 'string' },
    'godot-receipt': { type: 'string' },
    'build-dir': { type: 'string' },
    zip: { type: 'string' },
    'zip-sha256': { type: 'string' },
    'zip-manifest': { type: 'string' },
  } });
  if (values.help) {
    console.log(usage);
  } else {
    if (!values.manifest || !values['godot-receipt']) throw new Error('Both --manifest and --godot-receipt are required.');
    if (!values.zip && (values['zip-sha256'] || values['zip-manifest'])) throw new Error('ZIP options require --zip.');
    const report = await verifyAssetDropIn({
      root,
      manifestPath: values.manifest,
      buildDir: path.resolve(values['build-dir'] ?? path.join(root, 'dist-pages')),
      godotReceipt: values['godot-receipt'],
      zipPath: values.zip,
      zipSha256: values['zip-sha256'],
      zipManifest: values['zip-manifest'],
    });
    console.log(JSON.stringify(report, null, 2));
    if (!report.ok) process.exitCode = 1;
  }
} catch (error) {
  console.log(JSON.stringify({ ok: false, errors: [{ stage: 'prerequisite', message: error.message }] }, null, 2));
  process.exitCode = 1;
}
