#!/usr/bin/env node
/** Capture labeled offline proof PNGs from live Godot world exports. */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { getRound4Camera, getRound4Lighting, readRound4Snapshots } from './lib/round4-replay-data.mjs';
import { renderRound4Chromium } from './lib/round4-chromium.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const ARTIFACTS = path.join(ROOT, 'artifacts/round4_proof');
const { values: args } = parseArgs({ options: {
  'snapshot-dir': { type: 'string', default: path.join(ARTIFACTS, 'snapshots') },
  'out-dir': { type: 'string', default: ARTIFACTS },
  overlay: { type: 'string' },
  shots: { type: 'string' },
  width: { type: 'string', default: '1920' },
  height: { type: 'string', default: '1080' },
  help: { type: 'boolean' },
} });
if (args.help) {
  console.log('render-round4-proof.mjs --snapshot-dir DIR --out-dir DIR [--overlay RAW_CPU_PNG_DIR] [--shots ID,ID] [--width 1920 --height 1080]');
  process.exit(0);
}

const width = Number(args.width);
const height = Number(args.height);
if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1920 || height < 1080) {
  throw new Error('Round 4 proof output requires at least 1920x1080');
}
const output = path.resolve(args['out-dir']);
const overlaySource = args.overlay && path.resolve(args.overlay);
if (overlaySource === output) throw new Error('Use different directories for input frames and labeled proof PNGs');

const entries = readRound4Snapshots(path.resolve(args['snapshot-dir']), args.shots?.split(','));
const backend = overlaySource ? 'Offline CPU rasterizer' : 'Offline Chromium WebGL2';
const provenanceLabel = overlaySource ? 'OFFLINE CPU REPLAY / GODOT HEADLESS SNAPSHOT' : 'OFFLINE WEBGL2 REPLAY / GODOT HEADLESS SNAPSHOT';
const sha256 = (file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const records = entries.map((entry) => ({
  ...entry,
  camera: getRound4Camera(entry, width / height),
  lighting: getRound4Lighting(entry),
}));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'round4-proof-'));

try {
  const raw = overlaySource || temp;
  const browserReport = overlaySource ? null : await renderRound4Chromium({
    records, root: ROOT, dir: temp, width, height,
  });

  fs.mkdirSync(output, { recursive: true });
  const shots = records.map((entry) => {
    const hud = { ...entry.snapshot.hud_snapshot, ...entry.dump.hud_snapshot };
    const dock = hud.event_dock;
    const expanded = Boolean(dock?.expanded ?? dock?.open);
    const source = path.join(raw, `${entry.id}.png`);
    const target = path.join(output, `${entry.id}.png`);
    return {
      id: entry.id,
      source,
      target,
      width,
      height,
      viewport: entry.camera.viewport,
      show_hud: expanded && dock?.visible !== false && !hud.minimap?.clean_hud_hidden,
      hud,
      provenance_label: provenanceLabel,
      png_info: {
        ProofBackend: backend,
        NativeGodotForwardPlus: 'false',
        ForwardPlusEquivalent: 'false',
        SourceScene: 'Live Godot headless scene and HUD snapshots',
        SnapshotCamera: entry.id,
        WorldDumpSHA256: sha256(entry.dumpPath),
        GodotSnapshotSHA256: sha256(entry.snapshotPath),
        CapturedGeometryDigest: entry.dump.geometry_digest || 'unavailable',
        RenderInputPNG_SHA256: sha256(source),
      },
    };
  });

  const overlay = spawnSync(process.env.SEED_PROOF_PYTHON || 'python3', [
    fileURLToPath(new URL('./lib/round4-proof-overlay.py', import.meta.url)),
  ], {
    input: JSON.stringify({ shots, atlas_dir: path.join(ROOT, 'godot/assets/ui/atlas') }),
    encoding: 'utf8',
    maxBuffer: 4 * 1024 * 1024,
    timeout: 180000,
  });
  if (overlay.error) throw overlay.error;
  if (overlay.status !== 0) throw new Error(`Replay overlay failed: ${overlay.stderr}`);
  const overlays = new Map(JSON.parse(overlay.stdout).map((result) => [result.id, result]));
  const reports = records.map((entry, i) => ({
    id: entry.id,
    image: path.basename(shots[i].target),
    dimensions: [width, height],
    capture_path: entry.dir,
    capture: shots[i].png_info,
    png_sha256: sha256(shots[i].target),
    camera: entry.camera,
    lighting: entry.lighting,
    source_mesh_counts: entry.dump.mesh_counts,
    source_missing_assets: entry.dump.missing_asset_details ?? [],
    source_unsupported_features: entry.dump.unsupported_features ?? entry.snapshot.unsupported_effects ?? [],
    hud_overlay: overlays.get(entry.id),
    event_dock_expanded: shots[i].show_hud,
  }));
  const manifest = {
    schema: 'seed_round4_offline_proof_v1',
    backend,
    native_godot_forward_plus: false,
    forward_plus_equivalent: false,
    browser: browserReport,
    hud_source: 'Captured Godot visible event rows, layout, reticle, and atlas-backed hotbar',
    shots: reports,
  };
  fs.writeFileSync(path.join(output, 'round4_replay_manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`${backend}: ${reports.length} proof PNGs in ${output}`);
} finally {
  fs.rmSync(temp, { force: true, recursive: true });
}
