/**
 * @file tests/faction-war-horns-and-battle-standards-pack.test.js
 * Comprehensive verification suite for standalone pack_faction_war_horns_and_battle_standards
 * (3 faction rallying war-horns + 3 faction rallying battle-standards).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ARMORY_SOCKET_SPECS,
  ENTRIES,
  FACTION_STANDARD_ENTRIES,
  FACTION_STANDARD_IDS,
  FACTION_STANDARD_LINKS,
  FACTION_STANDARD_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  createPack,
  entries,
  getEntries,
  pack,
} from '../src/content/packs/weapons_tools/faction_war_horns_and_battle_standards/index.js';
import {
  computeOccupiedGridBounds,
  countConnectedComponents,
} from '../src/content/packs/weapons_tools/monster_race_arsenal/sculptHelpers.js';
import { validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../src/content/packs/PackLoader.js';
import { classifyArmoryEntry } from '../scripts/export/round5-armory.mjs';
import { resolveDeclaredMaterial } from '../scripts/export/lib/semantic-materials.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(
  __dirname,
  '../src/content/packs/weapons_tools/faction_war_horns_and_battle_standards'
);

const EXPECTED_ITEMS = Object.freeze([
  // [id, faction, weaponClass, handedness, tier, expectEmissive, expectMats, armoryExpected]
  [
    'std_morningstar_sunburst_warhorn',
    'kingdom_morningstar',
    'horn',
    'one_hand',
    'T3',
    false,
    ['ashlar', 'brass', 'fur', 'glaze', 'silk', 'forged_metal'],
    { kind: 'instrument', combat_set: '', hand: 'one', primary_side: 'right' },
  ],
  [
    'std_ironthorn_frost_ram_warhorn',
    'marches_ironthorn',
    'horn',
    'one_hand',
    'T3',
    true,
    ['ashlar', 'iron', 'forged_metal', 'fur', 'ice', 'emissive_rune'],
    { kind: 'instrument', combat_set: '', hand: 'one', primary_side: 'right' },
  ],
  [
    'std_copperanvil_bronze_signal_trumpet',
    'commonwealth_copperanvil',
    'horn',
    'one_hand',
    'T3',
    true,
    ['brass', 'iron', 'forged_metal', 'fur', 'timber', 'emissive_rune'],
    { kind: 'instrument', combat_set: '', hand: 'one', primary_side: 'right' },
  ],
  [
    'std_silverwoods_living_antler_standard',
    'concord_emerald_bough',
    'standard',
    'two_hand',
    'T3',
    true,
    ['timber', 'ashlar', 'brass', 'forged_metal', 'fabric', 'fur', 'emissive_rune', 'foliage'],
    { kind: 'spear', combat_set: 'polearm_spear', hand: 'two', primary_side: 'right' },
  ],
  [
    'std_sunspire_crescent_horse_tail_tugh',
    'sunspire_sultanate',
    'standard',
    'two_hand',
    'T3',
    true,
    ['timber', 'brass', 'glaze', 'silk', 'fabric', 'fur', 'emissive_rune'],
    { kind: 'spear', combat_set: 'polearm_spear', hand: 'two', primary_side: 'right' },
  ],
  [
    'std_greyharbor_admiralty_ensign_pike',
    'kingdom_greyharbor_south',
    'standard',
    'two_hand',
    'T3',
    false,
    ['timber', 'brass', 'forged_metal', 'iron', 'fur', 'fabric', 'silk'],
    { kind: 'spear', combat_set: 'polearm_spear', hand: 'two', primary_side: 'right' },
  ],
]);

const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const ALLOWED_ATOMIC_KEYS = new Set(['version', 'ports', 'item']);
const VALID_PAINT_PRESETS = new Set([
  'ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'thatch',
  'metal', 'silk', 'fur', 'feather', 'scale', 'glaze',
]);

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

test('pack metadata, exports, FACTION_STANDARD_LINKS, and AssetPackContract validation pass', () => {
  assert.equal(PACK_ID, 'pack_faction_war_horns_and_battle_standards');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'weapons_tools');
  assert.deepEqual(PACK_BASE_CLASSES_USED, ['IsekaiRelicAndGuildArtifactBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(ENTRIES.length, 6);
  assert.equal(FACTION_STANDARD_ENTRIES.length, 6);
  assert.equal(entries.length, 6);
  assert.equal(getEntries().length, 6);
  assert.equal(FACTION_STANDARD_SPECS.length, 6);
  assert.equal(FACTION_STANDARD_IDS.length, 6);
  assert.equal(Object.keys(FACTION_STANDARD_LINKS).length, 6);
  assert.equal(Object.keys(ARMORY_SOCKET_SPECS).length, 6);

  const builtPack = createPack();
  assert.equal(builtPack.packId, PACK_ID);
  assert.equal(builtPack.entries.length, 6);
  assert.equal(builtPack.factionStandardLinks, FACTION_STANDARD_LINKS);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, `Validation errors: ${JSON.stringify(validation.errors)}`);
  assert.equal(validation.errors.length, 0);
});

test('all 6 IDs are unique and absent from existing armory_v1.json (ready for 300 milestone)', () => {
  const armoryPath = path.resolve(__dirname, '../godot/data/armory_v1.json');
  const armory = JSON.parse(fs.readFileSync(armoryPath, 'utf8'));
  assert.equal(new Set(FACTION_STANDARD_IDS).size, 6);
  for (const id of FACTION_STANDARD_IDS) {
    assert.equal(armory.entries[id], undefined, `Collision detected with existing armory ID: ${id}`);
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
    assert.ok(inst.weaponMeta.tipSocket && Number.isFinite(inst.weaponMeta.tipSocket.position.x));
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

test('all 6 items match weaponMeta sockets, orthonormal axes, faction links, atomicSpec whitelist, and classifyArmoryEntry', () => {
  const byId = new Map(ENTRIES.map((e) => [e.id, e]));
  assert.equal(byId.size, EXPECTED_ITEMS.length);

  for (const [id, faction, weaponClass, handedness, tier, , , armoryExpected] of EXPECTED_ITEMS) {
    const entry = byId.get(id);
    assert.ok(entry, `Missing entry ${id}`);
    assert.equal(entry.faction, faction);
    assert.equal(entry.tier, tier);
    assert.ok(
      NINE_CANONICAL_POLITY_IDS.includes(entry.polityId),
      `${id}: non-canonical polityId ${entry.polityId}`
    );

    const link = FACTION_STANDARD_LINKS[id];
    assert.ok(link, `Missing FACTION_STANDARD_LINKS for ${id}`);
    assert.equal(link.faction, faction);
    assert.equal(link.weaponClass, weaponClass);
    assert.equal(link.handedness, handedness);
    assert.equal(link.tier, tier);

    const wm = entry.weaponMeta;
    assert.ok(wm && Object.isFrozen(wm), `${id}: weaponMeta must be frozen`);
    assert.equal(wm.weaponClass, weaponClass);
    assert.equal(wm.handedness, handedness);
    assert.equal(wm.gripMode, handedness);
    assert.equal(wm.tier, tier);
    assert.equal(wm.faction, faction);
    assert.equal(wm.armoryReady, true);
    assert.ok(
      wm.gripDiameterMeters >= 0.028 && wm.gripDiameterMeters <= 0.05,
      `${id}: gripDiameter out of range (${wm.gripDiameterMeters})`
    );

    const q = wm.handGripSocket.rotation;
    assert.ok(Math.abs(Math.hypot(q.x, q.y, q.z, q.w) - 1) <= 0.001, `${id}: non-unit handGripSocket quaternion`);

    if (handedness === 'two_hand') {
      assert.ok(wm.secondaryGripSocket, `${id}: expected secondaryGripSocket for two-handed standard`);
      const qs = wm.secondaryGripSocket.rotation;
      assert.ok(
        Math.abs(Math.hypot(qs.x, qs.y, qs.z, qs.w) - 1) <= 0.001,
        `${id}: non-unit secondaryGripSocket quaternion`
      );
      assert.ok(
        wm.handGripSocket.position.y > wm.secondaryGripSocket.position.y + 0.25,
        `${id}: primary grip must sit cleanly above secondary grip`
      );
    } else {
      assert.equal(wm.secondaryGripSocket, null, `${id}: one-hand warhorn must have null secondaryGripSocket`);
    }

    assert.ok(wm.tipSocket, `${id}: missing tipSocket`);
    assert.equal(wm.tipSocket.socketId, 'tip');
    const dir = wm.tipSocket.direction;
    assert.ok(Math.abs(Math.hypot(dir.x, dir.y, dir.z) - 1) <= 0.001, `${id}: non-unit tipSocket direction`);

    assert.ok(Object.isFrozen(entry.atomicSpec), `${id}: atomicSpec must be frozen`);
    for (const k of Object.keys(entry.atomicSpec)) {
      assert.ok(ALLOWED_ATOMIC_KEYS.has(k), `${id}: disallowed atomicSpec key "${k}"`);
    }

    const classified = classifyArmoryEntry(entry);
    assert.deepEqual(classified, armoryExpected, `Unexpected armory classification for ${id}`);

    const sock = ARMORY_SOCKET_SPECS[id];
    assert.ok(sock, `Missing ARMORY_SOCKET_SPECS for ${id}`);
    assert.equal(sock.faction, faction);
    assert.equal(sock.weaponClass, weaponClass);
    assert.equal(sock.tier, tier);
    // Verify unit orthonormal axis_m and face_m
    assert.ok(Math.abs(Math.hypot(...sock.axis_m) - 1) <= 1e-4, `${id}: non-unit axis_m`);
    assert.ok(Math.abs(Math.hypot(...sock.face_m) - 1) <= 1e-4, `${id}: non-unit face_m`);
    const dot = sock.axis_m[0] * sock.face_m[0] + sock.axis_m[1] * sock.face_m[1] + sock.axis_m[2] * sock.face_m[2];
    assert.ok(Math.abs(dot) <= 1e-4, `${id}: axis_m and face_m not orthogonal (dot=${dot})`);
  }
});

test('all 6 items meet LOD0 & LOD1 grounding, 0 rawPruned, <= 2% bounds drift, drawCalls <= 10, canonical PBR, finite buffers, and unique silhouettes', () => {
  const occupancyHashes = new Set();
  const expectEmissiveMap = new Map(EXPECTED_ITEMS.map(([id, , , , , em]) => [id, em]));
  const expectMatsMap = new Map(EXPECTED_ITEMS.map(([id, , , , , , mats]) => [id, mats]));

  for (const entry of ENTRIES) {
    const built0 = entry.buildAtomicBuffers({ lodLevel: 0 });
    const built1 = entry.buildAtomicBuffers({ lodLevel: 1 });
    assert.ok(Array.isArray(built0.buffers) && built0.buffers.length > 0, `${entry.id}: empty LOD0 buffers`);
    assert.ok(Array.isArray(built1.buffers) && built1.buffers.length > 0, `${entry.id}: empty LOD1 buffers`);
    assert.ok(
      built0.stats.drawCalls > 0 && built0.stats.drawCalls <= 10,
      `${entry.id}: LOD0 drawCalls=${built0.stats.drawCalls} exceeds <= 10`
    );
    assert.ok(
      built1.stats.drawCalls > 0 && built1.stats.drawCalls <= 10,
      `${entry.id}: LOD1 drawCalls=${built1.stats.drawCalls} exceeds <= 10`
    );
    assert.ok(
      built0.stats.distinctColorCount >= 20,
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
    const socketChecks = [
      ['grip_m', sock.grip_m],
      ['tip_m', sock.tip_m],
    ];
    if (entry.weaponMeta.handedness === 'two_hand') {
      socketChecks.push(['secondary_m', sock.secondary_m]);
    }
    for (const [label, pt] of socketChecks) {
      assert.equal(pt.length, 3, `${entry.id}: ${label} must be 3D array`);
      for (let i = 0; i < 3; i += 1) {
        assert.ok(Number.isFinite(pt[i]), `${entry.id}: ${label}[${i}] non-finite`);
      }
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

  assert.equal(occupancyHashes.size, 6, 'All 6 items must have unique 3D occupancy hashes');
});

test('pack source files have zero three imports, zero matte_voxel literals, valid paint presets, zero spaced middots, and zero emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.deepEqual(files.sort(), ['battleStandards.js', 'index.js', 'warHorns.js']);
  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!/\bfrom\s+['"]three(?:\/|['"])/.test(src), `${file}: forbidden three import`);
    assert.ok(!/\bimport\s*\(\s*['"]three(?:\/|['"])/.test(src), `${file}: forbidden dynamic three import`);
    assert.ok(!/\brequire\s*\(\s*['"]three(?:\/|['"])/.test(src), `${file}: forbidden require('three')`);
    assert.ok(!/['"]matte_voxel['"]/.test(src), `${file}: forbidden matte_voxel literal`);
    assert.ok(!/\bMAT\.SCALE\b/.test(src), `${file}: undefined MAT.SCALE (use MAT.CHITIN)`);
    for (const m of src.matchAll(/\bpaint\s*\(\s*['"]([^'"]+)['"]/g)) {
      assert.ok(VALID_PAINT_PRESETS.has(m[1]), `${file}: invalid paint() preset "${m[1]}"`);
    }
    assert.ok(!SPACED_MIDDOT_RE.test(src), `${file}: forbidden spaced middot`);
    assert.ok(!EMOJI_RE.test(src), `${file}: forbidden Unicode emoji`);
  }
});
