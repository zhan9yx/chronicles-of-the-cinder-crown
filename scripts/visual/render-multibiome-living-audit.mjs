#!/usr/bin/env node
/**
 * ORCH-DELTA-3: Multi-Biome Wilderness & Living-World Visual Audit Sweep Runner.
 *
 * Reuses the exact existing V5-03 snapshot exporter + V5-04 offline CPU PBR replay
 * pipeline (`render-round4-cpu-input.mjs` + `render-round4-cpu.py --strict-water`)
 * with zero wheel-reinvention.
 *
 * Renders 6 randomized/distinct non-temperate wilderness & living-world proof shots
 * at 1600x900:
 *   01_alpine_snowpeak_frostgate_settlement
 *   02_volcanic_basalt_badlands_outpost
 *   03_mistfen_marsh_wetland_village
 *   04_amber_canyon_caravan_oasis
 *   05_live_wildlife_herd_and_predator
 *   06_living_town_street_v7_npcs
 *
 * Usage:
 *   node scripts/visual/render-multibiome-living-audit.mjs \
 *     [--out-dir /abs/dir] [--seed 20261221] [--shots s1,s2] [--width 1600] [--height 900] [--replay]
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import {
  HONEST_LIMITATIONS,
  V5_RENDER_BACKEND,
  WATERMARK_LINES,
} from '../engineering/lib/v5-preview/provenance.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const AUDIT_GD = 'res://tests/headless_delta3_multibiome_living_audit.gd';
const DEFAULT_OUT_DIR = '/Users/yixuan.zhang/.gemini/antigravity/brain/d9b72b3c-9d6d-4266-981f-92a902c7d546/wave_delta_multibiome_audit';

const ALL_SHOTS = [
  '01_alpine_snowpeak_frostgate_settlement',
  '02_volcanic_basalt_badlands_outpost',
  '03_mistfen_marsh_wetland_village',
  '04_amber_canyon_caravan_oasis',
  '05_live_wildlife_herd_and_predator',
  '06_living_town_street_v7_npcs',
];

const SHOT_LABELS = {
  '01_alpine_snowpeak_frostgate_settlement': '01 - Alpine Snow Peak / Frostgate Wilderness Settlement',
  '02_volcanic_basalt_badlands_outpost': '02 - Volcanic Basalt / Ash Badlands Outpost',
  '03_mistfen_marsh_wetland_village': '03 - Mistfen Marsh / Wetland Village & Water',
  '04_amber_canyon_caravan_oasis': '04 - Amber Canyon / Arid Caravan Settlement',
  '05_live_wildlife_herd_and_predator': '05 - Live Wildlife Ecology Herd & Predators',
  '06_living_town_street_v7_npcs': '06 - Living Town Street with V7 Humanoid NPCs',
};

const { values: args } = parseArgs({
  options: {
    'out-dir': { type: 'string', default: DEFAULT_OUT_DIR },
    'snapshot-dir': { type: 'string', default: '' },
    seed: { type: 'string', default: '20261221' },
    width: { type: 'string', default: '1600' },
    height: { type: 'string', default: '900' },
    scale: { type: 'string', default: '1' },
    jobs: { type: 'string' },
    shots: { type: 'string' },
    replay: { type: 'boolean', default: false },
    'skip-sheets': { type: 'boolean', default: false },
  },
});

const width = Number(args.width);
const height = Number(args.height);
const scale = Number(args.scale);
const seed = Number(args.seed);
const jobs = args.jobs ? Number(args.jobs) : Math.min(4, Math.max(1, os.cpus().length));
const outDir = path.resolve(args['out-dir']);
const snapshotDir = args['snapshot-dir']
  ? path.resolve(args['snapshot-dir'])
  : path.join(os.tmpdir(), `delta3_multibiome_snapshots_${seed}`);
const selectedShots = args.shots
  ? args.shots.split(',').map((s) => s.trim()).filter(Boolean)
  : [...ALL_SHOTS];

const sha256File = (f) => createHash('sha256').update(fs.readFileSync(f)).digest('hex');

function resolveGodotBin() {
  if (process.env.GODOT_BIN && fs.existsSync(process.env.GODOT_BIN)) return process.env.GODOT_BIN;
  for (const cand of ['/opt/homebrew/bin/godot', '/Applications/Godot.app/Contents/MacOS/Godot', 'godot']) {
    if (cand === 'godot' || fs.existsSync(cand)) return cand;
  }
  return 'godot';
}

function run(cmd, argv, opts = {}) {
  const res = spawnSync(cmd, argv, { cwd: ROOT, stdio: 'inherit', ...opts });
  if (res.error) throw res.error;
  if (res.status !== 0) {
    throw new Error(`${cmd} ${argv.slice(0, 5).join(' ')} failed with status ${res.status ?? res.signal}`);
  }
}

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(snapshotDir, { recursive: true });

if (!args.replay) {
  const godotBin = resolveGodotBin();
  const gdArgs = [
    '--headless',
    '--path', path.join(ROOT, 'godot'),
    '--script', AUDIT_GD,
    '--',
    '--out-dir', snapshotDir,
    '--shots', selectedShots.join(','),
    '--seed', String(seed),
    '--width', String(width),
    '--height', String(height),
  ];
  console.log(`[DELTA-3] Exporting ${selectedShots.length} live multi-biome & living-world snapshots (seed=${seed}) -> ${snapshotDir}`);
  run(godotBin, gdArgs);
}

const pyExe = process.env.SEED_PROOF_PYTHON || 'python3';
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'delta3-multibiome-pbr-'));
try {
  const triDir = path.join(tmpDir, 'triangles');
  const renderDir = path.join(tmpDir, 'renders');
  fs.mkdirSync(triDir, { recursive: true });
  fs.mkdirSync(renderDir, { recursive: true });

  for (const shotId of selectedShots) {
    const snapJson = path.join(snapshotDir, shotId, 'snapshot.json');
    assert(fs.existsSync(snapJson), `Missing exported snapshot for ${shotId}: ${snapJson}`);
    const packArgs = [
      'scripts/engineering/render-round4-cpu-input.mjs',
      '--snapshot-dir', snapshotDir,
      '--out-dir', triDir,
      '--shots', shotId,
      '--width', String(width),
      '--height', String(height),
    ];
    run(process.execPath, packArgs);
  }

  run(pyExe, [
    'scripts/engineering/render-round4-cpu.py',
    '--input', triDir,
    '--out', renderDir,
    '--scale', String(scale),
    '--aovs', 'beauty',
    '--strict-water',
    '--jobs', String(Math.min(jobs, selectedShots.length)),
    '--compress-level', '4',
    ...selectedShots,
  ]);

  const shotReceipts = [];
  for (const shotId of selectedShots) {
    const srcPng = path.join(renderDir, `${shotId}.beauty.png`);
    const dstPng = path.join(outDir, `${shotId}.png`);
    fs.copyFileSync(srcPng, dstPng);
    const srcProv = path.join(renderDir, `${shotId}.provenance.json`);
    const dstProv = path.join(outDir, `${shotId}.provenance.json`);
    fs.copyFileSync(srcProv, dstProv);
    const prov = JSON.parse(fs.readFileSync(dstProv, 'utf8'));
    assert.equal(prov.render_backend, V5_RENDER_BACKEND);
    assert.equal(prov.is_native_godot_gpu, false);
    shotReceipts.push({
      id: shotId,
      label: SHOT_LABELS[shotId] ?? shotId,
      file: `${shotId}.png`,
      path: dstPng,
      sha256: sha256File(dstPng),
      dimensions: prov.dimensions,
      triangles: prov.geometry_summary?.written ?? 0,
      v2_surface_triangles: prov.geometry_summary?.v2SurfaceTriangles ?? 0,
    });
  }

  const exportSummarySrc = path.join(snapshotDir, 'multibiome_living_export_summary.json');
  if (fs.existsSync(exportSummarySrc)) {
    fs.copyFileSync(exportSummarySrc, path.join(outDir, 'multibiome_living_export_summary.json'));
  }

  if (!args['skip-sheets']) {
    const composePy = `
import json, os, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

out_dir = Path(sys.argv[1])
labels = json.loads(sys.argv[2])
shot_ids = json.loads(sys.argv[3])
title = sys.argv[4]

def load_font(sz):
    for p in ("/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf", "/System/Library/Fonts/Helvetica.ttc"):
        if os.path.isfile(p):
            try:
                return ImageFont.truetype(p, sz)
            except OSError:
                pass
    return ImageFont.load_default()

paths = [out_dir / f"{sid}.png" for sid in shot_ids]
if all(p.is_file() for p in paths):
    cols, rows = 3, 2
    tile_w, tile_h = 800, 450
    pad = 16
    cap_h = 34
    hdr_h = 56
    W = cols * tile_w + (cols + 1) * pad
    H = hdr_h + rows * (tile_h + cap_h) + (rows + 1) * pad
    canvas = Image.new("RGB", (W, H), (14, 18, 24))
    draw = ImageDraw.Draw(canvas)
    f_hdr = load_font(24)
    f_cap = load_font(17)
    draw.text((pad, 15), title, font=f_hdr, fill=(242, 232, 206))
    for idx, (sid, p) in enumerate(zip(shot_ids, paths)):
        r, c = divmod(idx, cols)
        x = pad + c * (tile_w + pad)
        y = hdr_h + pad + r * (tile_h + cap_h + pad)
        im = Image.open(p).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        canvas.paste(im, (x, y))
        draw.rectangle([x, y + tile_h, x + tile_w, y + tile_h + cap_h], fill=(24, 30, 40))
        draw.rectangle([x, y, x + tile_w - 1, y + tile_h + cap_h - 1], outline=(76, 92, 114), width=1)
        draw.text((x + 12, y + tile_h + 7), labels.get(sid, sid), font=f_cap, fill=(235, 240, 248))
    dst = out_dir / "00_contact_sheet_multibiome_living_01_06.png"
    canvas.save(dst, format="PNG", compress_level=4)
    print(f"Composed {dst} ({W}x{H})")
`;
    run(pyExe, [
      '-c',
      composePy,
      outDir,
      JSON.stringify(SHOT_LABELS),
      JSON.stringify(ALL_SHOTS),
      `ORCH-DELTA-3 Multi-Biome & Living-World Offline CPU PBR Audit (seed=${seed}, --strict-water)`,
    ]);
  }

  const manifestPath = path.join(outDir, 'multibiome_living_audit_manifest.json');
  const prevById = new Map();
  if (fs.existsSync(manifestPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      for (const s of prev.shots ?? []) prevById.set(s.id, s);
    } catch { /* ignore */ }
  }
  for (const s of shotReceipts) prevById.set(s.id, s);
  const orderedShots = ALL_SHOTS.filter((id) => prevById.has(id)).map((id) => prevById.get(id));

  const manifest = {
    schema: 'delta3_multibiome_living_audit_manifest_v1',
    render_backend: V5_RENDER_BACKEND,
    is_native_godot_gpu: false,
    is_cpu_replay: true,
    strict_water: true,
    world_seed: seed,
    watermark_lines: [...WATERMARK_LINES],
    limitations: [...HONEST_LIMITATIONS],
    dimensions: [width, height],
    shot_count: orderedShots.length,
    shots: orderedShots,
  };
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`[DELTA-3] Done (${shotReceipts.length} rendered, ${orderedShots.length} total in manifest): ${manifestPath}`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
