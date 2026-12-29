#!/usr/bin/env node
/**
 * W2-INT 10-Shot Full-World Offline CPU PBR Visual Verification Gallery Runner.
 *
 * 1. Invokes `godot --headless --path godot --script ../scripts/visual/w2-int-10shot-exporter.gd`
 *    to export V5-03 world dumps for all 10 curated full-world hero shots across:
 *      - 5 capitals (Greyharbor, Frostgate, Ironvein/Copperanvil, Dawncrest/Morningstar, Whitebirch/Emeraldbough)
 *      - W2-02 Living Sky (clouds, aurora, twin moons, volcanic ash plume)
 *      - W2-05 Bald-Donut Closure (128-352m canopy band + horizon multi-lobe canopies)
 *      - W2-06 Plazas, moored vessels & overhead festoons (with live wall-anchor audit)
 *      - WP-BLD-4 Tier-3 seamless Grand Flagship Halls
 *      - W2-07 + WP-MOD-3 Western Postroad verges, vignettes & modular river snap-bridge
 *      - WP-INT-2 High-density 4-layer dressed interiors (tavern_inn + library_study)
 * 2. Packs triangle streams (`render-round4-cpu-input.mjs`) and renders via the V5-04
 *    Offline CPU PBR Material & Lighting Diagnostic Replay engine (`render-round4-cpu.py`).
 * 3. Composes 2 crisp labeled overview contact sheets:
 *      - `00_contact_sheet_world_01_06.png` (2x3 grid of shots 01..06)
 *      - `00_contact_sheet_world_07_10.png` (2x2 grid of shots 07..10)
 * 4. Writes honest non-GPU provenance manifest `w2_int_10shot_manifest.json`.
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
const EXPORTER_GD = path.join(ROOT, 'scripts/visual/w2-int-10shot-exporter.gd');
const DEFAULT_OUT_DIR = '/Users/yixuan.zhang/.gemini/antigravity/brain/d9b72b3c-9d6d-4266-981f-92a902c7d546/wave6_progress_gallery/w2_int_10shot_fullworld';

const ALL_SHOTS = [
  '01_greyharbor_plaza_and_festoons',
  '02_greyharbor_flagship_hall',
  '03_frostgate_citadel_aurora',
  '04_cinder_crown_volcanic_terraces',
  '05_sunspire_oasis_market',
  '06_silverwood_canopy_terraces',
  '07_western_postroad_and_modular_bridge',
  '08_wilderness_ecotone_vista',
  '09_interior_tavern_dressed',
  '10_interior_noble_library_or_guild',
];

const SHOT_LABELS = {
  '01_greyharbor_plaza_and_festoons': '01 · Greyharbor Plaza, Vessels & Festoons',
  '02_greyharbor_flagship_hall': '02 · Greyharbor Grand Flagship Hall (WP-BLD-4)',
  '03_frostgate_citadel_aurora': '03 · Frostgate Citadel & W2-02 Aurora / Moons',
  '04_cinder_crown_volcanic_terraces': '04 · Ironvein / Cinder Volcanic Ash Terraces',
  '05_sunspire_oasis_market': '05 · Dawncrest Golden Market & Flagship Hall',
  '06_silverwood_canopy_terraces': '06 · Whitebirch Silverwood Canopy + W2-05 Closure',
  '07_western_postroad_and_modular_bridge': '07 · Western Postroad (W2-07) & Modular Bridge (WP-MOD-3)',
  '08_wilderness_ecotone_vista': '08 · Live Wilderness Ecotone & W2-05 Forest Vista',
  '09_interior_tavern_dressed': '09 · WP-INT-2 Dressed Tavern & Sunken Hearth',
  '10_interior_noble_library_or_guild': '10 · WP-INT-2 Dressed Loft Mezzanine Library',
};

const { values: args } = parseArgs({
  options: {
    'out-dir': { type: 'string', default: DEFAULT_OUT_DIR },
    'snapshot-dir': { type: 'string', default: '' },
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
const jobs = args.jobs ? Number(args.jobs) : Math.min(4, Math.max(1, os.cpus().length));
const outDir = path.resolve(args['out-dir']);
const snapshotDir = args['snapshot-dir']
  ? path.resolve(args['snapshot-dir'])
  : path.join(os.tmpdir(), 'w2_int_10shot_snapshots');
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
  if (res.status !== 0) throw new Error(`${cmd} ${argv.slice(0, 4).join(' ')} failed with status ${res.status ?? res.signal}`);
}

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(snapshotDir, { recursive: true });

if (!args.replay) {
  const godotBin = resolveGodotBin();
  const gdArgs = [
    '--headless',
    '--path', path.join(ROOT, 'godot'),
    '--script', EXPORTER_GD,
    '--',
    '--out-dir', snapshotDir,
    '--shots', selectedShots.join(','),
    '--width', String(width),
    '--height', String(height),
  ];
  console.log(`[W2-INT] Exporting ${selectedShots.length} live Godot snapshots -> ${snapshotDir}`);
  run(godotBin, gdArgs);
}

const pyExe = process.env.SEED_PROOF_PYTHON || 'python3';
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'w2-int-10shot-pbr-'));
try {
  const triDir = path.join(tmpDir, 'triangles');
  const renderDir = path.join(tmpDir, 'renders');
  fs.mkdirSync(triDir, { recursive: true });
  fs.mkdirSync(renderDir, { recursive: true });

  // Stream per-shot triangle packing to keep temp disk usage bounded, then render cleanly
  const shotReceipts = [];
  for (const shotId of selectedShots) {
    const snapJson = path.join(snapshotDir, shotId, 'snapshot.json');
    assert(fs.existsSync(snapJson), `Missing exported snapshot for ${shotId}: ${snapJson}`);
    const isInterior = shotId.startsWith('09_') || shotId.startsWith('10_');
    const packArgs = [
      'scripts/engineering/render-round4-cpu-input.mjs',
      '--snapshot-dir', snapshotDir,
      '--out-dir', triDir,
      '--shots', shotId,
      '--width', String(width),
      '--height', String(height),
    ];
    if (isInterior) packArgs.push('--disable-frustum-cull');
    run(process.execPath, packArgs);
  }

  run(pyExe, [
    'scripts/engineering/render-round4-cpu.py',
    '--input', triDir,
    '--out', renderDir,
    '--scale', String(scale),
    '--aovs', 'beauty',
    '--jobs', String(Math.min(jobs, selectedShots.length)),
    '--compress-level', '4',
    ...selectedShots,
  ]);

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
      interior_triangles: prov.geometry_summary?.interiorArrayTriangles ?? 0,
    });
  }

  // Copy festoon audit + export summary if present
  for (const extra of ['greyharbor_festoon_audit.json', 'w2_int_export_summary.json']) {
    const sp = path.join(snapshotDir, extra);
    if (fs.existsSync(sp)) fs.copyFileSync(sp, path.join(outDir, extra));
  }

  // Compose 2 labeled contact sheets if all shots exist in outDir
  if (!args['skip-sheets']) {
    const composePy = `
import json, os, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

out_dir = Path(sys.argv[1])
labels = json.loads(sys.argv[2])

def load_font(sz):
    for p in ("/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf", "/System/Library/Fonts/Helvetica.ttc"):
        if os.path.isfile(p):
            try:
                return ImageFont.truetype(p, sz)
            except OSError:
                pass
    return ImageFont.load_default()

def compose(shot_ids, cols, rows, title, out_name):
    paths = [out_dir / f"{sid}.png" for sid in shot_ids]
    if not all(p.is_file() for p in paths):
        print(f"Skipping {out_name}: missing shots")
        return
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
    dst = out_dir / out_name
    canvas.save(dst, format="PNG", compress_level=4)
    print(f"Composed {dst} ({W}x{H})")

compose(${JSON.stringify(ALL_SHOTS.slice(0, 6))}, 3, 2, "W2-INT Full-World Offline CPU PBR Gallery — Capitals & Flagship Halls (01-06)", "00_contact_sheet_world_01_06.png")
compose(${JSON.stringify(ALL_SHOTS.slice(6, 10))}, 2, 2, "W2-INT Full-World Offline CPU PBR Gallery — Postroad, Wilderness & Dressed Interiors (07-10)", "00_contact_sheet_world_07_10.png")
`;
    run(pyExe, ['-c', composePy, outDir, JSON.stringify(SHOT_LABELS)]);
  }

  const manifestPath = path.join(outDir, 'w2_int_10shot_manifest.json');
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
    schema: 'w2_int_10shot_gallery_manifest_v1',
    render_backend: V5_RENDER_BACKEND,
    is_native_godot_gpu: false,
    is_cpu_replay: true,
    watermark_lines: [...WATERMARK_LINES],
    limitations: [...HONEST_LIMITATIONS],
    dimensions: [width, height],
    shot_count: orderedShots.length,
    shots: orderedShots,
  };
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`[W2-INT] Done (${shotReceipts.length} rendered, ${orderedShots.length} total in manifest): ${manifestPath}`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
