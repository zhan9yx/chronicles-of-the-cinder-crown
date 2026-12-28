/**
 * @file tests/regional-maces-warhammers-and-scepters-pack.test.js
 * Comprehensive verification suite for standalone pack_regional_maces_warhammers_and_scepters
 * (6 vivid, silhouette-distinct 1H regional maces, warhammers, martial scepter & druid club).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ARMORY_SOCKET_SPECS,
  ENTRIES,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  REGIONAL_MACE_WEAPON_ENTRIES,
  REGIONAL_MACE_WEAPON_IDS,
  REGIONAL_MACE_WEAPON_LINKS,
  REGIONAL_MACE_WEAPON_SPECS,
  createPack,
  entries,
  getEntries,
  pack,
} from '../src/content/packs/weapons_tools/regional_maces_warhammers_and_scepters/index.js';
import {
  computeOccupiedGridBounds,
  countConnectedComponents,
} from '../src/content/packs/weapons_tools/monster_race_arsenal/sculptHelpers.js';
import {
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../src/content/packs/PackLoader.js';
import { classifyArmoryEntry } from '../scripts/export/round5-armory.mjs';
import { resolveDeclaredMaterial } from '../scripts/export/lib/semantic-materials.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(
  __dirname,
  '../src/content/packs/weapons_tools/regional_maces_warhammers_and_scepters'
);
const ARMORY_JSON_PATH = path.resolve(__dirname, '../godot/data/armory_v1.json');

const EXPECTED_WEAPONS = Object.freeze([
  // [id, polity, subBiome, belt, weaponClass, rarityTier, tier, expectEmissive, expectMats, armoryExpected]
  [
    'mce_morningstar_sunburst_flanged_mace',
    'kingdom_morningstar',
    'wildflower_meadow',
    'dawn_heartlands',
    'mace',
    3,
    'T3',
    true,
    ['forged_metal', 'iron', 'brass', 'fur', 'silk', 'emissive_rune'],
    { kind: 'mace', combat_set: '1h_axe', hand: 'one', primary_side: 'right' },
  ],
  [
    'mce_ironthorn_glacier_spiked_morningstar',
    'marches_ironthorn',
    'alpine_frost_ridge',
    'northern_marches',
    'mace',
    3,
    'T3',
    true,
    ['iron', 'forged_metal', 'brass', 'timber', 'fur', 'ice', 'emissive_rune'],
    { kind: 'mace', combat_set: '1h_axe', hand: 'one', primary_side: 'right' },
  ],
  [
    'mce_copperanvil_runed_forge_warhammer',
    'commonwealth_copperanvil',
    'terracotta_canyon',
    'copper_uplands',
    'mace',
    3,
    'T3',
    true,
    ['iron', 'forged_metal', 'brass', 'timber', 'fur', 'emissive_rune'],
    { kind: 'mace', combat_set: '1h_axe', hand: 'one', primary_side: 'right' },
  ],
  [
    'mce_sunspire_solar_lotus_scepter',
    'sunspire_sultanate',
    'amber_canyon_badlands',
    'sunspire_dunes',
    'mace',
    4,
    'T4',
    true,
    ['brass', 'glaze', 'timber', 'silk', 'forged_metal', 'emissive_rune'],
    { kind: 'mace', combat_set: '1h_axe', hand: 'one', primary_side: 'right' },
  ],
  [
    'mce_silverwoods_ironwood_druid_shillelagh',
    'concord_emerald_bough',
    'whispering_forest',
    'sylvan_reaches',
    'club',
    3,
    'T3',
    true,
    ['timber', 'endgrain', 'brass', 'fur', 'foliage', 'emissive_rune'],
    { kind: 'club', combat_set: '1h_axe', hand: 'one', primary_side: 'right' },
  ],
  [
    'mce_greyharbor_boarding_belaying_maul',
    'kingdom_greyharbor_south',
    'coastal_saltmarsh_harbor',
    'eastmere_lowlands',
    'mace',
    2,
    'T2',
    false,
    ['timber', 'endgrain', 'iron', 'brass', 'fabric', 'glaze'],
    { kind: 'mace', combat_set: '1h_axe', hand: 'one', primary_side: 'right' },
  ],
]);

const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const ALLOWED_ATOMIC_KEYS = new Set(['version', 'ports', 'item']);

function computeOccupancyHash(grid) {
  let h = 2166136261;
  const cells = grid.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const bit = cells[i] !== 0 ? 1 : 0;
    h ^= bit + (i & 0xff);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return `${grid.dimX}x${grid.dimY}x${grid.dimZ}:${h.toString(16)}`;
}

function assertFiniteTypedArray(arr, label) {
  assert.ok(arr && arr.length > 0, `${label}: empty buffer array`);
  for (let i = 0; i < arr.length; i += 1) {
    assert.ok(Number.isFinite(arr[i]), `${label}: non-finite value at index ${i} (${arr[i]})`);
  }
}

test('pack metadata, exports, REGIONAL_MACE_WEAPON_LINKS, zero ID collisions, and AssetPackContract validation pass', () => {
  assert.equal(PACK_ID, 'pack_regional_maces_warhammers_and_scepters');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'weapons_tools');
  assert.deepEqual(PACK_BASE_CLASSES_USED, ['IsekaiRelicAndGuildArtifactBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(ENTRIES.length, 6);
  assert.equal(REGIONAL_MACE_WEAPON_ENTRIES.length, 6);
  assert.equal(entries.length, 6);
  assert.equal(getEntries().length, 6);
  assert.equal(REGIONAL_MACE_WEAPON_SPECS.length, 6);
  assert.equal(REGIONAL_MACE_WEAPON_IDS.length, 6);
  assert.equal(new Set(REGIONAL_MACE_WEAPON_IDS).size, 6);
  assert.equal(Object.keys(REGIONAL_MACE_WEAPON_LINKS).length, 6);
  assert.equal(Object.keys(ARMORY_SOCKET_SPECS).length, 6);

  const builtPack = createPack();
  assert.equal(builtPack.packId, PACK_ID);
  assert.equal(builtPack.entries.length, 6);
  assert.equal(builtPack.regionalMaceWeaponLinks, REGIONAL_MACE_WEAPON_LINKS);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, `Validation errors: ${JSON.stringify(validation.errors)}`);
  assert.equal(validation.errors.length, 0);

  const armory = JSON.parse(fs.readFileSync(ARMORY_JSON_PATH, 'utf8'));
  const existingArmoryIds = new Set(Object.keys(armory.entries ?? {}));
  for (const id of REGIONAL_MACE_WEAPON_IDS) {
    assert.equal(existingArmoryIds.has(id), false, `${id}: collides with existing armory_v1.json entry`);
  }
});

test('PackLoader registerIntoWorldContentRegistry, appraisal view, and load/dispose lifecycle succeed', async () => {
  const registered = [];
  const mockRegistry = {
    registerIsekaiRelicOrArtifact(inst) {
      registered.push(inst);
    },
  };
  const summary = registerIntoWorldContentRegistry(createPack(), mockRegistry);
  assert.equal(summary.packId, PACK_ID);
  assert.equal(summary.domain, PACK_DOMAIN);
  assert.equal(summary.registeredCount, 6);
  assert.equal(registered.length, 6);

  for (const inst of registered) {
    const masked = inst.inspectArtifactView(false);
    const revealed = inst.inspectArtifactView(true);
    assert.equal(masked.isAppraised, false);
    assert.equal(revealed.isAppraised, true);
    assert.equal(inst.weaponMeta.armoryReady, true);
    assert.equal(inst.weaponMeta.faction, inst.faction);
    assert.ok(inst.weaponMeta.tipSocket && Number.isFinite(inst.weaponMeta.tipSocket.position.y));
    assert.ok(Number.isInteger(inst.discoveryMeta?.rarityTier));
  }

  const loaded = await pack.load();
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 6);
  assert.equal(loaded.disposed, false);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 6 regional blunt arms match weaponMeta sockets, orthonormal axes, discoveryMeta, atomicSpec whitelist, and 1H classifyArmoryEntry', () => {
  const byId = new Map(ENTRIES.map((e) => [e.id, e]));
  assert.equal(byId.size, EXPECTED_WEAPONS.length);

  for (const [id, polity, subBiome, belt, weaponClass, rarityTier, tier, , , armoryExpected] of EXPECTED_WEAPONS) {
    const entry = byId.get(id);
    assert.ok(entry, `Missing entry ${id}`);
    assert.equal(entry.faction, polity);
    assert.equal(entry.subBiome, subBiome);
    assert.equal(entry.belt, belt);
    assert.equal(entry.tier, tier);
    assert.ok(
      NINE_CANONICAL_POLITY_IDS.includes(entry.polityId),
      `${id}: non-canonical polityId ${entry.polityId}`
    );

    const dmVal = validateAssetDiscoveryMeta(entry.discoveryMeta);
    assert.equal(dmVal.ok, true, `${id}: discoveryMeta errors ${JSON.stringify(dmVal.errors)}`);
    assert.ok(
      Number.isInteger(entry.discoveryMeta.rarityTier)
        && entry.discoveryMeta.rarityTier >= 2
        && entry.discoveryMeta.rarityTier <= 4,
      `${id}: rarityTier out of [2, 4] (${entry.discoveryMeta.rarityTier})`
    );
    assert.equal(entry.discoveryMeta.rarityTier, rarityTier);
    assert.deepEqual(entry.discoveryMeta.biomeTags, [subBiome]);
    assert.deepEqual(entry.discoveryMeta.cultureTags, [polity]);

    const link = REGIONAL_MACE_WEAPON_LINKS[id];
    assert.ok(link, `Missing REGIONAL_MACE_WEAPON_LINKS for ${id}`);
    assert.equal(link.subBiome, subBiome);
    assert.equal(link.polity, polity);
    assert.equal(link.belt, belt);
    assert.equal(link.rarityTier, rarityTier);
    assert.equal(link.weaponClass, weaponClass);
    assert.equal(link.tier, tier);
    assert.deepEqual(link.armoryClassification, armoryExpected);

    const wm = entry.weaponMeta;
    assert.ok(wm && Object.isFrozen(wm), `${id}: weaponMeta must be frozen`);
    assert.equal(wm.weaponClass, weaponClass);
    assert.equal(wm.handedness, 'one_hand');
    assert.equal(wm.gripMode, 'one_hand');
    assert.equal(wm.secondaryGripSocket, null, `${id}: one-hand weapon must have null secondaryGripSocket`);
    assert.equal(wm.tier, tier);
    assert.equal(wm.faction, polity);
    assert.equal(wm.armoryReady, true);
    assert.ok(
      wm.gripDiameterMeters >= 0.028 && wm.gripDiameterMeters <= 0.05,
      `${id}: gripDiameter out of range (${wm.gripDiameterMeters})`
    );

    const q = wm.handGripSocket.rotation;
    assert.ok(Math.abs(Math.hypot(q.x, q.y, q.z, q.w) - 1) <= 0.001, `${id}: non-unit handGripSocket quaternion`);

    assert.ok(wm.tipSocket, `${id}: missing tipSocket`);
    assert.equal(wm.tipSocket.socketId, 'tip');
    const dir = wm.tipSocket.direction;
    assert.ok(Math.abs(Math.hypot(dir.x, dir.y, dir.z) - 1) <= 0.001, `${id}: non-unit tipSocket direction`);
    assert.ok(
      wm.tipSocket.position.y > wm.handGripSocket.position.y + 0.30,
      `${id}: tipSocket must sit cleanly above handGripSocket`
    );

    assert.ok(Object.isFrozen(entry.atomicSpec), `${id}: atomicSpec must be frozen`);
    for (const k of Object.keys(entry.atomicSpec)) {
      assert.ok(ALLOWED_ATOMIC_KEYS.has(k), `${id}: disallowed atomicSpec key "${k}"`);
    }

    const classified = classifyArmoryEntry(entry);
    assert.deepEqual(classified, armoryExpected, `Unexpected armory classification for ${id}`);
    assert.equal(classified.hand, 'one', `${id}: must classify as one-handed weapon`);
    assert.notEqual(classified.kind, 'dual_blades', `${id}: must not misroute to dual_blades`);

    const sock = ARMORY_SOCKET_SPECS[id];
    assert.ok(sock, `Missing ARMORY_SOCKET_SPECS for ${id}`);
    assert.equal(sock.faction, polity);
    assert.equal(sock.weaponClass, weaponClass);
    assert.equal(sock.tier, tier);
    assert.ok(Math.abs(Math.hypot(...sock.axis_m) - 1) <= 1e-5, `${id}: non-unit axis_m`);
    assert.ok(Math.abs(Math.hypot(...sock.face_m) - 1) <= 1e-5, `${id}: non-unit face_m`);
    const dot = sock.axis_m[0] * sock.face_m[0] + sock.axis_m[1] * sock.face_m[1] + sock.axis_m[2] * sock.face_m[2];
    assert.ok(Math.abs(dot) <= 1e-5, `${id}: axis_m and face_m not orthogonal (dot=${dot})`);
  }
});

test('all 6 regional blunt arms meet LOD0 & LOD1 grounding, 0 rawPruned, <= 2% drift, drawCalls <= 8, canonical PBR, finite buffers, and unique silhouettes', () => {
  const occupancyHashes = new Set();
  const expectEmissiveMap = new Map(EXPECTED_WEAPONS.map(([id, , , , , , , em]) => [id, em]));
  const expectMatsMap = new Map(EXPECTED_WEAPONS.map(([id, , , , , , , , mats]) => [id, mats]));

  for (const entry of ENTRIES) {
    const built0 = entry.buildAtomicBuffers({ lodLevel: 0 });
    const built1 = entry.buildAtomicBuffers({ lodLevel: 1 });
    assert.ok(Array.isArray(built0.buffers) && built0.buffers.length > 0, `${entry.id}: empty LOD0 buffers`);
    assert.ok(Array.isArray(built1.buffers) && built1.buffers.length > 0, `${entry.id}: empty LOD1 buffers`);
    assert.ok(
      built0.stats.drawCalls > 0 && built0.stats.drawCalls <= 8,
      `${entry.id}: LOD0 drawCalls=${built0.stats.drawCalls} exceeds <= 8`
    );
    assert.ok(
      built1.stats.drawCalls > 0 && built1.stats.drawCalls <= 8,
      `${entry.id}: LOD1 drawCalls=${built1.stats.drawCalls} exceeds <= 8`
    );
    assert.ok(
      built0.stats.distinctColorCount >= 24,
      `${entry.id}: low distinctColorCount=${built0.stats.distinctColorCount}`
    );

    const audit = built0.pruneAudit;
    assert.equal(audit.prePruneComponents, 1, `${entry.id}: LOD0 prePruneComponents=${audit.prePruneComponents}`);
    assert.equal(audit.postPruneComponents, 1, `${entry.id}: LOD0 postPruneComponents=${audit.postPruneComponents}`);
    assert.equal(audit.droppedVoxels, 0, `${entry.id}: LOD0 droppedVoxels=${audit.droppedVoxels}`);
    assert.equal(audit.lod1DroppedVoxels, 0, `${entry.id}: LOD1 rawPruned=${audit.lod1DroppedVoxels}`);
    assert.equal(countConnectedComponents(built0.voxelGrid), 1, `${entry.id}: LOD0 disconnected voxels`);

    const lod1Grid = built0.voxelGrid.downsample(2);
    assert.equal(countConnectedComponents(lod1Grid), 1, `${entry.id}: LOD1 disconnected voxels`);
    assert.equal(
      lod1Grid.pruneFloatingVoxels({ policy: 'ground' }).pruned,
      0,
      `${entry.id}: LOD1 pruneFloatingVoxels != 0`
    );

    const occ = computeOccupiedGridBounds(built0.voxelGrid);
    assert.equal(occ.minY, 0, `${entry.id}: grid minY must be 0`);
    assert.ok(occ.solidVoxels > 2500, `${entry.id}: unexpectedly low solid voxels (${occ.solidVoxels})`);

    occupancyHashes.add(computeOccupancyHash(built0.voxelGrid));

    const mats0 = new Set();
    const mats1 = new Set();
    for (const buf of built0.buffers) {
      mats0.add(buf.materialKey);
      assert.notEqual(buf.materialKey, 'unknown_solid', `${entry.id}: forbidden unknown_solid material`);
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id}: forbidden matte_voxel material`);
      assert.ok(
        !['water', 'oil', 'magma'].includes(buf.materialKey),
        `${entry.id}: forbidden static fluid "${buf.materialKey}"`
      );
      const resolved = resolveDeclaredMaterial(buf.materialKey);
      assert.ok(
        resolved && resolved.key !== 'unknown_solid' && resolved.id !== 29,
        `${entry.id}: undeclared or fallback materialKey "${buf.materialKey}"`
      );
      assertFiniteTypedArray(buf.positions, `${entry.id}:${buf.materialKey}:positions`);
      assertFiniteTypedArray(buf.normals, `${entry.id}:${buf.materialKey}:normals`);
      assertFiniteTypedArray(buf.colors, `${entry.id}:${buf.materialKey}:colors`);
      assertFiniteTypedArray(buf.indices, `${entry.id}:${buf.materialKey}:indices`);
      assert.equal(buf.positions.length % 3, 0);
      assert.equal(buf.normals.length, buf.positions.length);
      assert.equal(buf.colors.length, buf.positions.length);
      assert.equal(buf.indices.length % 3, 0);
    }
    for (const buf of built1.buffers) {
      mats1.add(buf.materialKey);
      const resolved = resolveDeclaredMaterial(buf.materialKey);
      assert.ok(resolved && resolved.id !== 29, `${entry.id}: LOD1 fallback materialKey "${buf.materialKey}"`);
      assertFiniteTypedArray(buf.positions, `${entry.id}:lod1:${buf.materialKey}:positions`);
    }

    for (const m of expectMatsMap.get(entry.id)) {
      assert.ok(mats0.has(m), `${entry.id}: missing expected canonical LOD0 material "${m}" (got ${[...mats0]})`);
      assert.ok(mats1.has(m), `${entry.id}: expected canonical material "${m}" to survive LOD1 (got ${[...mats1]})`);
    }
    if (expectEmissiveMap.get(entry.id)) {
      assert.ok(mats0.has('emissive_rune'), `${entry.id}: expected emissive_rune at LOD0`);
      assert.ok(mats1.has('emissive_rune'), `${entry.id}: expected emissive_rune to survive LOD1`);
    }

    const h0 = entry.buildVisual({ lodLevel: 0 });
    const h1 = entry.build({ lodLevel: 1 });
    assert.equal(h0.bounds.min.y, 0, `${entry.id}: LOD0 min.y=${h0.bounds.min.y}`);
    assert.equal(h1.bounds.min.y, 0, `${entry.id}: LOD1 min.y=${h1.bounds.min.y}`);
    assert.ok(h1.stats.vertexCount <= h0.stats.vertexCount, `${entry.id}: LOD1 verts exceed LOD0`);

    for (const axis of ['x', 'y', 'z']) {
      const span0 = h0.bounds.max[axis] - h0.bounds.min[axis];
      const span1 = h1.bounds.max[axis] - h1.bounds.min[axis];
      const driftPct = Math.abs(span1 - span0) / Math.max(1e-6, span0);
      assert.ok(
        driftPct <= 0.02,
        `${entry.id}: LOD0->LOD1 ${axis} bounds drift ${(driftPct * 100).toFixed(2)}% > 2% (LOD0=${span0.toFixed(4)}m, LOD1=${span1.toFixed(4)}m)`
      );
    }

    const sock = ARMORY_SOCKET_SPECS[entry.id];
    assert.equal(sock.bounds_min_m[1], 0);
    for (const [label, pt] of [['grip_m', sock.grip_m], ['tip_m', sock.tip_m]]) {
      assert.ok(
        pt[0] >= h0.bounds.min.x - 0.01 && pt[0] <= h0.bounds.max.x + 0.01 &&
        pt[1] >= h0.bounds.min.y - 0.005 && pt[1] <= h0.bounds.max.y + 0.01 &&
        pt[2] >= h0.bounds.min.z - 0.01 && pt[2] <= h0.bounds.max.z + 0.01,
        `${entry.id}: ${label} out of bounds ${JSON.stringify(pt)} vs ${JSON.stringify(h0.bounds)}`
      );
    }

    h0.dispose();
    h0.dispose();
    h1.dispose();
    assert.equal(h0.disposed, true);
  }

  assert.equal(occupancyHashes.size, 6, 'All 6 regional blunt arms must have unique 3D occupancy hashes');
});

test('pack source files have zero three imports, zero matte_voxel literals, zero invalid paint presets, zero undefined MAT props, zero spaced middots, and zero emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.deepEqual(files.sort(), ['index.js', 'macesA.js', 'macesB.js']);
  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!/\bfrom\s+['"]three(?:\/|['"])/.test(src), `${file}: forbidden three import`);
    assert.ok(!/\bimport\s*\(\s*['"]three(?:\/|['"])/.test(src), `${file}: forbidden dynamic three import`);
    assert.ok(!/\brequire\s*\(\s*['"]three(?:\/|['"])/.test(src), `${file}: forbidden require('three')`);
    assert.ok(!/['"]matte_voxel['"]/.test(src), `${file}: forbidden matte_voxel literal`);
    assert.ok(!/\bMAT\.(?:SCALE|FOLIAGE)\b/.test(src), `${file}: undefined MAT property`);
    assert.ok(!/paint\s*\(\s*['"](?:fabric|foliage|stone)['"]/.test(src), `${file}: invalid paint() preset`);
    assert.ok(!SPACED_MIDDOT_RE.test(src), `${file}: forbidden spaced middot`);
    assert.ok(!EMOJI_RE.test(src), `${file}: forbidden Unicode emoji`);
  }
});
