/**
 * @file tests/elemental-altars-and-summoning-shrines-pack.test.js
 * Contract, biome/polity/element linkage, grounding (minY === 0 LOD0 & LOD1),
 * connectivity (rawPruned === 0 LOD0 & LOD1), even-min/odd-max zero LOD drift,
 * draw-call budget (=== 4 matching ASSET_BUDGETS.biome_wonder.maxDrawCalls),
 * emissive_rune & full material survival at LOD0 & LOD1, zero matte_voxel,
 * zero static fluids, zero Three.js imports, strict paint() allowlist,
 * and source hygiene tests for `pack_elemental_altars_and_summoning_shrines`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_BUDGETS,
  ASSET_PACK_DOMAINS,
  POLYMORPHIC_BASE_CLASSES,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { IsekaiRelicAndGuildArtifactBase } from '../src/registry/PolymorphicBaseClasses.js';
import * as packMod from '../src/content/packs/relics_artifacts/elemental_altars_and_summoning_shrines/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };
import manifestJson from '../src/content/packs/manifest.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/relics_artifacts/elemental_altars_and_summoning_shrines');

const FORBIDDEN_MAT_KEYS = new Set(['matte_voxel', 'unknown_solid', 'water', 'oil', 'magma']);
const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => !FORBIDDEN_MAT_KEYS.has(k))
);
const FLUID_KEYS = new Set(['water', 'oil', 'magma']);
const ALLOWED_PAINT_STYLES = new Set([
  'ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'thatch',
  'metal', 'silk', 'fur', 'feather', 'scale', 'glaze',
]);

const EXPECTED_IDS = [
  'altar_cinder_flamecrown_summoning_dais',
  'altar_frostpeak_glacial_mirror_shrine',
  'altar_copperanvil_stormcall_coil_pedestal',
  'altar_silverwoods_worldseed_grove_altar',
  'altar_sunspire_astral_zenith_focus_dais',
];

const EXPECTED_LINKS = {
  altar_cinder_flamecrown_summoning_dais: {
    biome: 'cinder_charred_thicket',
    polity: 'cinder_abyss_cult',
    element: 'pyromancy',
    mats: ['stone', 'ashlar', 'iron', 'emissive_rune'],
  },
  altar_frostpeak_glacial_mirror_shrine: {
    biome: 'alpine_frost_ridge',
    polity: 'marches_ironthorn',
    element: 'cryomancy',
    mats: ['stone', 'ice', 'iron', 'emissive_rune'],
  },
  altar_copperanvil_stormcall_coil_pedestal: {
    biome: 'terracotta_canyon',
    polity: 'commonwealth_copperanvil',
    element: 'stormcall',
    mats: ['stone', 'ashlar', 'brass', 'emissive_rune'],
  },
  altar_silverwoods_worldseed_grove_altar: {
    biome: 'ancient_dense_pinewood',
    polity: 'concord_emerald_bough',
    element: 'verdant',
    mats: ['stone', 'timber', 'foliage', 'emissive_rune'],
  },
  altar_sunspire_astral_zenith_focus_dais: {
    biome: 'amber_canyon_badlands',
    polity: 'neutral_steppe_nomad_khanate',
    element: 'astral',
    mats: ['stone', 'ashlar', 'brass', 'emissive_rune'],
  },
};

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\(['"]three(?:\/[^'"]*)?['"]\))/;
const PAINT_CALL_RE = /paint\s*\(\s*['"]([^'"]+)['"]/g;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;

function assertFiniteFloatArray(arr, label) {
  assert.ok(arr && arr.length > 0, `${label} must be non-empty`);
  for (let i = 0; i < arr.length; i += 1) {
    assert.ok(Number.isFinite(arr[i]), `${label}[${i}] is not finite: ${arr[i]}`);
  }
}

test('source hygiene: zero three imports, allowed paint styles only, zero spaced middots, zero emoji, zero matte or fluid literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'altar_cinder_flamecrown_summoning_dais.js',
    'altar_copperanvil_stormcall_coil_pedestal.js',
    'altar_frostpeak_glacial_mirror_shrine.js',
    'altar_silverwoods_worldseed_grove_altar.js',
    'altar_sunspire_astral_zenith_focus_dais.js',
    'helpers.js',
    'index.js',
  ]);

  const bannedCodeLiterals = ['matte_voxel', 'water', 'oil', 'magma'];
  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `forbidden three import in ${file}`);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `forbidden spaced middot in ${file}`);
    assert.equal(EMOJI_RE.test(src), false, `forbidden Unicode emoji in ${file}`);
    for (const m of src.matchAll(PAINT_CALL_RE)) {
      assert.ok(ALLOWED_PAINT_STYLES.has(m[1]), `disallowed paint('${m[1]}') in ${file}`);
    }
    if (file !== 'helpers.js') {
      for (const word of bannedCodeLiterals) {
        assert.equal(src.includes(`'${word}'`), false, `forbidden '${word}' literal in ${file}`);
        assert.equal(src.includes(`"${word}"`), false, `forbidden "${word}" literal in ${file}`);
      }
    }
  }

  const testSrc = fs.readFileSync(__filename, 'utf8');
  assert.equal(SPACED_MIDDOT_RE.test(testSrc), false, 'forbidden spaced middot in test file');
  assert.equal(EMOJI_RE.test(testSrc), false, 'forbidden Unicode emoji in test file');
});

test('pack descriptor, canonical manifest polities, ALTAR_LINKS, and validateAssetPackDescriptor pass with 0 errors', () => {
  assert.equal(packMod.PACK_ID, 'pack_elemental_altars_and_summoning_shrines');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'relics_artifacts');
  assert.equal(packMod.PACK_BUDGET, 'biome_wonder');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  assert.ok(Object.hasOwn(ASSET_BUDGETS, packMod.PACK_BUDGET));
  assert.deepEqual(packMod.PACK_BASE_CLASSES_USED, ['IsekaiRelicAndGuildArtifactBase']);
  for (const cls of packMod.PACK_BASE_CLASSES_USED) {
    assert.ok(POLYMORPHIC_BASE_CLASSES.includes(cls), `unknown base class ${cls}`);
  }

  const manifestPolities = new Set();
  for (const p of manifestJson.packs) {
    for (const pid of p.polityIds || []) manifestPolities.add(pid);
  }
  for (const pid of packMod.PACK_POLITY_IDS) {
    assert.ok(manifestPolities.has(pid), `polity ${pid} not found in manifest.json`);
  }

  const validation = validateAssetPackDescriptor(packMod.pack);
  assert.equal(
    validation.ok,
    true,
    `validateAssetPackDescriptor failed: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);
  assert.equal(packMod.verifyElementalAltarsPackContract().ok, true);

  assert.equal(packMod.ENTRIES.length, 5);
  assert.deepEqual(
    packMod.ENTRIES.map((e) => e.id).sort(),
    [...EXPECTED_IDS].sort()
  );

  const seenElements = new Set();
  const seenBiomes = new Set();
  for (const id of EXPECTED_IDS) {
    const entry = packMod.ENTRIES.find((e) => e.id === id);
    const link = packMod.ALTAR_LINKS[id];
    const exp = EXPECTED_LINKS[id];
    assert.ok(entry, `missing entry ${id}`);
    assert.ok(link, `missing link ${id}`);
    assert.equal(entry.biome, exp.biome);
    assert.equal(link.biomeKey, exp.biome);
    assert.equal(entry.polityId, exp.polity);
    assert.equal(link.polityId, exp.polity);
    assert.equal(link.elementKey, exp.element);
    seenElements.add(link.elementKey);
    seenBiomes.add(link.biomeKey);
    assert.equal(link.hasEmissive, true);
    assert.equal(link.forbidStaticWater, true);
    assert.match(link.emissiveHex, HEX_COLOR_RE);
    assert.ok(manifestPolities.has(link.polityId), `non-canonical polity ${link.polityId}`);
    assert.equal(entry.budget.category, 'biome_wonder');
    assert.equal(entry.budget.maxDrawCalls, ASSET_BUDGETS.biome_wonder.maxDrawCalls);
    assert.equal(entry.budget.declaredDrawCalls, 4);
    assert.deepEqual([...entry.budget.sharedMaterialKeys].sort(), [...exp.mats].sort());
  }
  assert.equal(seenElements.size, 5, 'all 5 altars must have distinct element keys');
  assert.equal(seenBiomes.size, 5, 'all 5 altars must span 5 distinct biomes');
});

test('all 5 altars satisfy minY===0, rawPruned===0, even/odd parity 0% LOD drift, drawCalls===4, vivid emissive_rune LOD0/LOD1, zero matte/fluids', () => {
  const maxDrawCalls = ASSET_BUDGETS.biome_wonder.maxDrawCalls;

  for (const entry of packMod.ENTRIES) {
    const capturedGrids = [];
    const h0 = entry.buildVisual({
      lodLevel: 0,
      inspectGrid: (grid, nodeName) => {
        if (nodeName === 'root') capturedGrids.push(grid);
      },
    });
    const h1 = entry.buildVisual({ lodLevel: 1 });

    assert.equal(capturedGrids.length, 1, `${entry.id} should expose exactly 1 root grid`);
    const rootGrid = capturedGrids[0];
    assert.ok(rootGrid instanceof VoxelCraftGrid);
    const diag0 = rootGrid.pruneFloatingVoxels({ policy: 'ground' });
    assert.equal(diag0.pruned, 0, `${entry.id} LOD0 rawPruned=${diag0.pruned}`);
    assert.equal(h0.rawPruned, 0, `${entry.id} handle rawPruned=${h0.rawPruned}`);

    const grid1 = rootGrid.downsample(2);
    const diag1 = grid1.pruneFloatingVoxels({ policy: 'ground' });
    assert.equal(diag1.pruned, 0, `${entry.id} LOD1 rawPruned=${diag1.pruned}`);

    // Exact even-min / odd-max integer footprints -> zero LOD0-to-LOD1 drift
    const ib = h0.diagnostic.intBounds;
    assert.equal(ib.minX % 2, 0, `${entry.id} minX=${ib.minX} must be even`);
    assert.equal(ib.maxX % 2, 1, `${entry.id} maxX=${ib.maxX} must be odd`);
    assert.equal(ib.minY, 0, `${entry.id} minY=${ib.minY} must be 0`);
    assert.equal(ib.maxY % 2, 1, `${entry.id} maxY=${ib.maxY} must be odd`);
    assert.equal(ib.minZ % 2, 0, `${entry.id} minZ=${ib.minZ} must be even`);
    assert.equal(ib.maxZ % 2, 1, `${entry.id} maxZ=${ib.maxZ} must be odd`);

    // Exact grounding minY === 0 on both LOD0 and LOD1
    assert.equal(h0.bounds.min.y, 0, `${entry.id} LOD0 minY=${h0.bounds.min.y}`);
    assert.equal(h1.bounds.min.y, 0, `${entry.id} LOD1 minY=${h1.bounds.min.y}`);
    assert.equal(entry.bounds.min.y, 0, `${entry.id} entry bounds minY=${entry.bounds.min.y}`);

    // Entry descriptor bounds match measured LOD0 bounds within 0.001 m
    for (const axis of ['x', 'y', 'z']) {
      assert.ok(
        Math.abs(entry.bounds.min[axis] - h0.bounds.min[axis]) <= 0.001,
        `${entry.id} descriptor min.${axis} mismatch (${entry.bounds.min[axis]} vs ${h0.bounds.min[axis]})`
      );
      assert.ok(
        Math.abs(entry.bounds.max[axis] - h0.bounds.max[axis]) <= 0.001,
        `${entry.id} descriptor max.${axis} mismatch (${entry.bounds.max[axis]} vs ${h0.bounds.max[axis]})`
      );
    }

    // LOD0-to-LOD1 bounds drift <= 2.0% (and exact 0% via even-min / odd-max)
    for (const axis of ['x', 'y', 'z']) {
      const span0 = h0.bounds.max[axis] - h0.bounds.min[axis];
      const span1 = h1.bounds.max[axis] - h1.bounds.min[axis];
      const driftPct = (Math.abs(span1 - span0) / Math.max(1e-6, span0)) * 100;
      assert.ok(
        driftPct <= 2.0,
        `${entry.id} ${axis} LOD drift=${driftPct.toFixed(3)}% exceeds 2.0%`
      );
      assert.equal(driftPct, 0, `${entry.id} ${axis} expected 0% drift, got ${driftPct.toFixed(4)}%`);
    }

    // Draw calls strictly === 4 === ASSET_BUDGETS.biome_wonder.maxDrawCalls
    assert.equal(h0.stats.drawCalls, maxDrawCalls, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls}`);
    assert.equal(h1.stats.drawCalls, maxDrawCalls, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls}`);
    assert.equal(h0.object3D.buffers.length, h0.stats.drawCalls);
    assert.equal(h1.object3D.buffers.length, h1.stats.drawCalls);

    // Finite buffers + canonical semantic materials + zero matte/fluids + vivid emissive_rune
    const checkBuffers = (buffers, lodLabel, minEmVerts) => {
      const keys = [];
      for (const b of buffers) {
        assert.ok(CANONICAL_MAT_KEYS.has(b.materialKey), `${entry.id} ${lodLabel} non-canonical mat ${b.materialKey}`);
        assert.equal(FORBIDDEN_MAT_KEYS.has(b.materialKey), false);
        assert.equal(FLUID_KEYS.has(b.materialKey), false);
        assertFiniteFloatArray(b.positions, `${entry.id}.${lodLabel}.${b.materialKey}.positions`);
        assertFiniteFloatArray(b.normals, `${entry.id}.${lodLabel}.${b.materialKey}.normals`);
        assertFiniteFloatArray(b.colors, `${entry.id}.${lodLabel}.${b.materialKey}.colors`);
        keys.push(b.materialKey);
      }
      assert.ok(keys.includes('emissive_rune'), `${entry.id} ${lodLabel} missing emissive_rune buffer`);
      assert.deepEqual(keys.sort(), [...entry.budget.sharedMaterialKeys].sort());
      const emVerts = buffers.find((b) => b.materialKey === 'emissive_rune').vertexCount;
      assert.ok(emVerts >= minEmVerts, `${entry.id} ${lodLabel} emissive_rune vertex count too low: ${emVerts}`);
    };
    checkBuffers(h0.object3D.buffers, 'LOD0', 4000);
    checkBuffers(h1.object3D.buffers, 'LOD1', 1000);

    // Clean fluid hygiene & disposal
    assert.equal(h0.forbidStaticWater, true);
    assert.deepEqual(h0.fluidContainers, []);
    h0.dispose();
    h1.dispose();
    assert.equal(h0.disposed, true);
    assert.equal(h1.disposed, true);
  }
});

test('lazy pack.load(), IsekaiRelicAndGuildArtifactBase instances, and ResourceScope disposal work cleanly', async () => {
  const scope = new ResourceScope();
  const loaded = await packMod.pack.load(scope);
  assert.equal(loaded.packId, packMod.PACK_ID);
  assert.equal(loaded.instances.length, 5);
  for (const inst of loaded.instances) {
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.equal(inst.forbidStaticWater, true);
    assert.deepEqual(inst.fluidContainers, []);
  }
  const h = packMod.ENTRIES[0].buildVisual({ scope, lodLevel: 1 });
  assert.equal(h.disposed, false);
  scope.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(h.disposed, true);
});
