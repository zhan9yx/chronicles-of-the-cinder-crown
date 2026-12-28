/**
 * @file tests/cultural-mantles-and-scarves.test.js
 * Wave 11C-1 tests for `cultural_mantles_and_scarves.js` and
 * `docs/subsystems/npc_diversity_and_wardrobe_guide.md`.
 *
 * Verifies:
 *   - All 6 regional cultural mantles build cleanly standalone grounded at y === 0.
 *   - All 6 overlay non-destructively onto canonical humanoid torsos in both
 *     `sculpted_c3` and `planar_noir` face styles (zero overwrites).
 *   - Single 26-connected component (`componentCount === 1`, `rawPruned === 0`, zero floating voxels).
 *   - Canonical semantic materials only (zero `matte_voxel`, zero static fluids).
 *   - Zero `three` imports, zero spaced middots, zero Unicode emoji.
 *   - Finite geometry buffers across all standalone and overlaid handles.
 *   - Distinct silhouettes (6 unique occupancy hashes).
 *   - Doc link integrity and hygiene for `docs/subsystems/npc_diversity_and_wardrobe_guide.md`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  HUMANOID_MATERIAL_KEYS,
  VOXEL_SIZE_METERS,
  VoxelCraftGrid,
  buildBodyCage,
  buildCraftAssetHandle,
  createMeterVoxelBrush,
  sculptReusableHumanoidCore,
} from '../src/avatar/ReusableHumanoidAnatomyCore.js';
import { computeSteppeCanvasLayout } from '../src/avatar/SteppeNomadBody.js';
import {
  CULTURAL_MANTLE_CATALOG,
  CULTURAL_MANTLE_IDS,
  CULTURAL_MANTLE_MATERIAL_KEYS,
  applyCulturalMantleOverlay,
  buildAllCulturalMantlePreviews,
  buildStandaloneMantlePreview,
  getCulturalMantleSpec,
} from '../src/content/packs/races_classes/modular_parts/cultural_mantles_and_scarves.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

const MODULE_REL = 'src/content/packs/races_classes/modular_parts/cultural_mantles_and_scarves.js';
const DOC_REL = 'docs/subsystems/npc_diversity_and_wardrobe_guide.md';
const SEMANTIC_MATS_REL = 'docs/architecture_research/semantic_material_table.json';
const RACE_PROFILES_REL = 'data/characters/race_appearance_profiles.json';
const STATIC_FLUID_KEYS = new Set(['water', 'oil', 'magma']);

function loadSemanticTable() {
  const raw = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, SEMANTIC_MATS_REL), 'utf8'));
  const keys = new Set((raw.materials || []).map((m) => m.key));
  const fluids = new Set((raw.materials || []).filter((m) => m.isFluidPlaceholder).map((m) => m.key));
  return { keys, fluids };
}

function assertFiniteBuffers(handle, label) {
  assert.ok(handle?.object3D, `${label}: missing object3D`);
  const buffers = handle.object3D.buffers;
  assert.ok(Array.isArray(buffers) && buffers.length > 0, `${label}: expected non-empty mesh buffers`);
  let totalVerts = 0;
  for (let i = 0; i < buffers.length; i += 1) {
    const buf = buffers[i];
    for (const attr of ['positions', 'normals', 'colors']) {
      const arr = buf[attr];
      if (!arr) continue;
      for (let k = 0; k < arr.length; k += 1) {
        assert.ok(Number.isFinite(arr[k]), `${label}: buffer[${i}].${attr}[${k}] is not finite`);
      }
      if (attr === 'positions') totalVerts += arr.length / 3;
    }
    if (buf.indices) {
      for (let k = 0; k < buf.indices.length; k += 1) {
        assert.ok(Number.isFinite(buf.indices[k]), `${label}: buffer[${i}].indices[${k}] is not finite`);
      }
    }
  }
  assert.ok(totalVerts > 100, `${label}: expected > 100 vertices, got ${totalVerts}`);
}

function computeOccupancyHash(grid) {
  const h = crypto.createHash('sha256');
  h.update(`${grid.dimX}x${grid.dimY}x${grid.dimZ}:`);
  const occ = new Uint8Array(grid.cells.length);
  for (let i = 0; i < grid.cells.length; i += 1) {
    occ[i] = grid.cells[i] !== 0 ? 1 : 0;
  }
  h.update(occ);
  return h.digest('hex');
}

function computeMinOccupiedY(grid) {
  const strideY = grid.dimX * grid.dimZ;
  for (let y = 0; y < grid.dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < grid.dimZ; z += 1) {
      const zOff = yOff + z * grid.dimX;
      for (let x = 0; x < grid.dimX; x += 1) {
        if (grid.cells[zOff + x] !== 0) return y;
      }
    }
  }
  return -1;
}

function buildHumanoidGrid({ raceId, faceStyle }) {
  const cage = buildBodyCage({ raceId, heightScale: 1.0 });
  const layout = computeSteppeCanvasLayout(cage, { voxelSizeMeters: VOXEL_SIZE_METERS });
  const grid = new VoxelCraftGrid(layout.dimX, layout.dimY, layout.dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: [...HUMANOID_MATERIAL_KEYS],
  });
  const brush = createMeterVoxelBrush(grid, layout.cx, layout.cz, VOXEL_SIZE_METERS);
  sculptReusableHumanoidCore(brush, {
    bodyProfile: cage.bodyProfile,
    landmarks: cage.landmarks,
    raceId,
    faceStyle,
  });
  return { grid, cage, layout };
}

test('static hygiene: zero three imports, zero matte_voxel literals, zero static fluids, zero middots, zero emoji', () => {
  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  const middotRe = / \u00b7 /;
  const threeImportRe = /from\s+['"]three(?:\/[^'"]*)?['"]|require\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)/;
  const matteLiteralRe = /['"`]matte_voxel['"`]/;
  const fluidLiteralRe = /['"`](?:water|oil|magma)['"`]/;

  const moduleSrc = fs.readFileSync(path.join(REPO_ROOT, MODULE_REL), 'utf8');
  assert.equal(threeImportRe.test(moduleSrc), false, `${MODULE_REL} must not import three`);
  assert.equal(matteLiteralRe.test(moduleSrc), false, `${MODULE_REL} must not contain matte_voxel`);
  assert.equal(fluidLiteralRe.test(moduleSrc), false, `${MODULE_REL} must not contain static fluid literals`);
  assert.equal(middotRe.test(moduleSrc), false, `${MODULE_REL} must not contain spaced middot`);
  assert.equal(emojiRe.test(moduleSrc), false, `${MODULE_REL} must not contain Unicode emoji`);

  const docSrc = fs.readFileSync(path.join(REPO_ROOT, DOC_REL), 'utf8');
  assert.equal(middotRe.test(docSrc), false, `${DOC_REL} must not contain spaced middot`);
  assert.equal(emojiRe.test(docSrc), false, `${DOC_REL} must not contain Unicode emoji`);
});

test('catalog metadata aligns with semantic_material_table.json and race_appearance_profiles.json', () => {
  const { keys: semanticKeys, fluids } = loadSemanticTable();
  const raceProfiles = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, RACE_PROFILES_REL), 'utf8'));
  const validRaceIds = new Set(raceProfiles.raceOrder || []);

  assert.equal(CULTURAL_MANTLE_IDS.length, 6, 'expected 6 canonical cultural mantles');
  assert.equal(Object.keys(CULTURAL_MANTLE_CATALOG).length, 6);

  for (const key of CULTURAL_MANTLE_MATERIAL_KEYS) {
    assert.ok(semanticKeys.has(key), `allowlist key ${key} must exist in semantic_material_table.json`);
    assert.equal(fluids.has(key), false, `allowlist key ${key} must not be a static fluid`);
    assert.notEqual(key, 'matte_voxel', 'allowlist must not include matte_voxel');
  }

  for (const id of CULTURAL_MANTLE_IDS) {
    const spec = getCulturalMantleSpec(id);
    assert.equal(spec.mantleId, id);
    assert.ok(typeof spec.polityId === 'string' && spec.polityId.length > 0);
    assert.ok(spec.raceAffinities.length > 0, `${id}: expected raceAffinities`);
    for (const rid of spec.raceAffinities) {
      assert.ok(validRaceIds.has(rid), `${id}: unknown raceAffinity ${rid}`);
    }
    assert.ok(spec.shoulderPadBounds, `${id}: missing shoulderPadBounds`);
    assert.ok(spec.materialKeys.length >= 3, `${id}: expected >= 3 materials`);
    for (const m of spec.materialKeys) {
      assert.ok(CULTURAL_MANTLE_MATERIAL_KEYS.includes(m), `${id}: unexpected material key ${m}`);
    }
    assert.ok(Object.keys(spec.paletteHex).length >= 3, `${id}: expected paletteHex entries`);
  }

  assert.throws(() => getCulturalMantleSpec('mnt_does_not_exist'), /Unknown cultural mantle ID/);
  assert.throws(() => applyCulturalMantleOverlay(null, null, CULTURAL_MANTLE_IDS[0]), TypeError);
});

test('all 6 standalone mantles are single-component, grounded at y=0, finite, and have distinct silhouettes', () => {
  const { keys: semanticKeys } = loadSemanticTable();
  const hashes = new Set();
  const previews = buildAllCulturalMantlePreviews({ lod: 0 });
  assert.equal(Object.keys(previews).length, 6);

  for (const id of CULTURAL_MANTLE_IDS) {
    const handle = previews[id];
    const spec = CULTURAL_MANTLE_CATALOG[id];
    const meta = handle.mantleMeta;

    assert.equal(handle.rawPruned, 0, `${id}: expected rawPruned === 0`);
    assert.equal(handle.droppedVoxels, 0, `${id}: expected droppedVoxels === 0`);
    assert.equal(handle.connectivity26.componentCount, 1, `${id}: expected 1 26-connected component, got ${handle.connectivity26.componentCount}`);
    assert.equal(handle.connectivity26.floatingVoxels, 0, `${id}: expected 0 floating voxels`);
    assert.equal(computeMinOccupiedY(handle.grid), 0, `${id}: standalone preview must sit grounded at y === 0`);
    assert.ok(meta.placedVoxels >= 5000, `${id}: expected rich sculpt (>= 5000 voxels), got ${meta.placedVoxels}`);

    for (const [matKey, count] of Object.entries(meta.materialCounts)) {
      assert.ok(count > 0);
      assert.ok(semanticKeys.has(matKey), `${id}: material ${matKey} not in semantic_material_table.json`);
      assert.ok(spec.materialKeys.includes(matKey), `${id}: material ${matKey} not listed in catalog`);
      assert.notEqual(matKey, 'matte_voxel');
      assert.equal(STATIC_FLUID_KEYS.has(matKey), false);
    }

    for (const axis of ['minX', 'maxX', 'minY', 'maxY', 'minZ', 'maxZ']) {
      assert.ok(
        Math.abs(meta.boundsMeters[axis] - spec.shoulderPadBounds[axis]) <= 0.02,
        `${id}: catalog ${axis}=${spec.shoulderPadBounds[axis]} drifted from sculpted ${meta.boundsMeters[axis]}`
      );
    }

    assertFiniteBuffers(handle, `standalone:${id}`);
    hashes.add(computeOccupancyHash(handle.grid));

    assert.equal(handle.isDisposed(), false);
    handle.dispose();
    handle.dispose();
    assert.equal(handle.isDisposed(), true);
  }

  assert.equal(hashes.size, 6, 'all 6 standalone mantles must have unique occupancy hashes');
});

test('all 6 mantles overlay non-destructively onto canonical sculpted_c3 and planar_noir humanoids', () => {
  for (const faceStyle of ['sculpted_c3', 'planar_noir']) {
    for (const id of CULTURAL_MANTLE_IDS) {
      const spec = CULTURAL_MANTLE_CATALOG[id];
      const raceId = spec.raceAffinities[0];
      const { grid, cage, layout } = buildHumanoidGrid({ raceId, faceStyle });
      const before = new Uint32Array(grid.cells);

      const res = applyCulturalMantleOverlay(
        grid,
        { bodyCage: cage, cx: layout.cx, cz: layout.cz },
        id
      );

      let overwritten = 0;
      let added = 0;
      for (let i = 0; i < before.length; i += 1) {
        if (before[i] !== 0 && grid.cells[i] !== before[i]) overwritten += 1;
        if (before[i] === 0 && grid.cells[i] !== 0) added += 1;
      }

      assert.equal(overwritten, 0, `${id} (${faceStyle}/${raceId}): must not overwrite occupied voxels`);
      assert.ok(added > 4000, `${id} (${faceStyle}/${raceId}): expected > 4000 added voxels, got ${added}`);
      assert.equal(res.outOfBounds, 0, `${id} (${faceStyle}/${raceId}): expected 0 out-of-bounds voxels`);
      assert.equal(res.rawPruned, 0, `${id} (${faceStyle}/${raceId}): expected rawPruned === 0`);
      assert.equal(
        res.connectivity26.componentCount,
        1,
        `${id} (${faceStyle}/${raceId}): expected 1 26-connected component, got ${res.connectivity26.componentCount}`
      );
      assert.equal(res.connectivity26.floatingVoxels, 0, `${id} (${faceStyle}/${raceId}): expected 0 floating voxels`);

      for (const matKey of Object.keys(res.materialCounts)) {
        assert.notEqual(matKey, 'matte_voxel');
        assert.equal(STATIC_FLUID_KEYS.has(matKey), false);
      }

      const handle = buildCraftAssetHandle(`${id}_${faceStyle}`, grid, { lodLevel: 0 });
      assertFiniteBuffers(handle, `overlay:${id}:${faceStyle}`);
      handle.dispose();
    }
  }
});

test('npc_diversity_and_wardrobe_guide.md exists, stays concise, and has zero broken local backtick paths', () => {
  const absDoc = path.join(REPO_ROOT, DOC_REL);
  const text = fs.readFileSync(absDoc, 'utf8');
  const lines = text.split(/\r?\n/).length;
  assert.ok(lines >= 70 && lines <= 130, `expected 70..130 lines in ${DOC_REL}, got ${lines}`);

  const pathPrefixRe = /^(?:godot|rust|src|data|public|scripts|docs|tests)\//;
  let checked = 0;
  for (const m of text.matchAll(/`([^`\n]+)`/g)) {
    const raw = m[1].trim().replace(/:\d+(?:-\d+)?$/, '');
    if (!pathPrefixRe.test(raw)) continue;
    if (/[*{}$<>|\s]/.test(raw) || raw.includes('...')) continue;
    checked += 1;
    const exists = fs.existsSync(path.join(REPO_ROOT, raw));
    assert.ok(exists, `${DOC_REL}: broken path reference \`${raw}\``);
  }
  assert.ok(checked >= 25, `expected >= 25 verified repo paths in ${DOC_REL}, got ${checked}`);

  for (const id of CULTURAL_MANTLE_IDS) {
    assert.ok(text.includes(id), `${DOC_REL} must document ${id}`);
  }
});
