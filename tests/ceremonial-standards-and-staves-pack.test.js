/**
 * @file tests/ceremonial-standards-and-staves-pack.test.js
 * Comprehensive verification suite for standalone pack_ceremonial_standards_and_staves
 * (6 cultural regional polearms, halberds & glaives, vs = 0.014m).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ARMORY_SOCKET_SPECS,
  CEREMONIAL_POLEARM_ENTRIES,
  ENTRIES,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  POLEARM_FACTION_LINKS,
  POLEARM_IDS,
  POLEARM_SPECS,
  createPack,
  entries,
  getEntries,
  pack,
} from '../src/content/packs/weapons_tools/ceremonial_standards_and_staves/index.js';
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
const PACK_DIR = path.resolve(__dirname, '../src/content/packs/weapons_tools/ceremonial_standards_and_staves');

const EXPECTED_POLEARMS = Object.freeze([
  // [id, faction, tier, expectEmissive, requiredMatKey]
  ['pol_morningstar_sunblade_halberd', 'kingdom_morningstar', 'T3', false, 'silk'],
  ['pol_copperanvil_runic_forge_bardiche', 'commonwealth_copperanvil', 'T3', true, 'emissive_rune'],
  ['pol_silverwoods_moonleaf_glaive', 'concord_emerald_bough', 'T3', false, 'glaze'],
  ['pol_blacksail_boarding_harpoon_pike', 'black_sail_brotherhood', 'T2', false, 'fabric'],
  ['pol_ironthorn_glacial_partisan_spear', 'marches_ironthorn', 'T3', true, 'ice'],
  ['pol_drow_obsidian_trident_scourge', 'underdark_drow_enclave', 'T3', true, 'scale'],
]);

const EXPECTED_ARMORY_CLASS = Object.freeze({
  kind: 'spear',
  combat_set: 'polearm_spear',
  hand: 'two',
  primary_side: 'right',
});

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

test('pack metadata, exports, POLEARM_FACTION_LINKS, and AssetPackContract validation pass', () => {
  assert.equal(PACK_ID, 'pack_ceremonial_standards_and_staves');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'weapons_tools');
  assert.deepEqual(PACK_BASE_CLASSES_USED, ['IsekaiRelicAndGuildArtifactBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(ENTRIES.length, 6);
  assert.equal(CEREMONIAL_POLEARM_ENTRIES.length, 6);
  assert.equal(entries.length, 6);
  assert.equal(getEntries().length, 6);
  assert.equal(POLEARM_SPECS.length, 6);
  assert.equal(POLEARM_IDS.length, 6);
  assert.equal(Object.keys(POLEARM_FACTION_LINKS).length, 6);
  assert.equal(Object.keys(ARMORY_SOCKET_SPECS).length, 6);

  const builtPack = createPack();
  assert.equal(builtPack.packId, PACK_ID);
  assert.equal(builtPack.entries.length, 6);
  assert.equal(builtPack.polearmFactionLinks, POLEARM_FACTION_LINKS);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, `Validation errors: ${JSON.stringify(validation.errors)}`);
  assert.equal(validation.errors.length, 0);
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
    assert.equal(inst.weaponMeta.weaponClass, 'polearm');
    assert.equal(inst.weaponMeta.armoryReady, true);
    assert.equal(inst.weaponMeta.faction, inst.faction);
    assert.ok(inst.weaponMeta.tipSocket && Number.isFinite(inst.weaponMeta.tipSocket.position.y));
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

test('all 6 entries match calibrated polearm weaponMeta sockets, faction links, atomicSpec whitelist, and classifyArmoryEntry', () => {
  const byId = new Map(ENTRIES.map((e) => [e.id, e]));
  assert.equal(byId.size, EXPECTED_POLEARMS.length);

  for (const [id, faction, tier] of EXPECTED_POLEARMS) {
    const entry = byId.get(id);
    assert.ok(entry, `Missing entry ${id}`);
    assert.equal(entry.faction, faction);
    assert.equal(entry.tier, tier);
    assert.ok(NINE_CANONICAL_POLITY_IDS.includes(entry.polityId), `${id}: non-canonical polityId ${entry.polityId}`);

    const link = POLEARM_FACTION_LINKS[id];
    assert.ok(link, `Missing POLEARM_FACTION_LINKS for ${id}`);
    assert.equal(link.faction, faction);
    assert.equal(link.weaponClass, 'polearm');
    assert.equal(link.tier, tier);

    const wm = entry.weaponMeta;
    assert.ok(wm && Object.isFrozen(wm), `${id}: weaponMeta must be frozen`);
    assert.equal(wm.weaponClass, 'polearm');
    assert.equal(wm.handedness, 'two_hand');
    assert.equal(wm.gripMode, 'two_hand');
    assert.equal(wm.tier, tier);
    assert.equal(wm.faction, faction);
    assert.equal(wm.armoryReady, true);
    assert.ok(wm.gripDiameterMeters >= 0.030 && wm.gripDiameterMeters <= 0.050, `${id}: gripDiameter out of range`);

    assert.equal(wm.handGripSocket.socketId, 'grip.R');
    assert.equal(wm.handGripSocket.parentBoneId, 'hand.R');
    const qp = wm.handGripSocket.rotation;
    assert.ok(Math.abs(Math.hypot(qp.x, qp.y, qp.z, qp.w) - 1) <= 0.001, `${id}: non-unit handGripSocket quaternion`);

    assert.ok(wm.secondaryGripSocket, `${id}: expected secondaryGripSocket`);
    assert.equal(wm.secondaryGripSocket.socketId, 'grip.L');
    assert.equal(wm.secondaryGripSocket.parentBoneId, 'hand.L');
    const qs = wm.secondaryGripSocket.rotation;
    assert.ok(Math.abs(Math.hypot(qs.x, qs.y, qs.z, qs.w) - 1) <= 0.001, `${id}: non-unit secondaryGripSocket quaternion`);

    assert.ok(wm.tipSocket, `${id}: missing tipSocket`);
    assert.equal(wm.tipSocket.socketId, 'tip');
    const dir = wm.tipSocket.direction;
    assert.ok(Math.abs(Math.hypot(dir.x, dir.y, dir.z) - 1) <= 0.001, `${id}: non-unit tipSocket direction`);
    assert.ok(
      wm.tipSocket.position.y > wm.handGripSocket.position.y &&
      wm.handGripSocket.position.y > wm.secondaryGripSocket.position.y,
      `${id}: expected tip.y > primary.y > secondary.y`
    );

    assert.ok(Object.isFrozen(entry.atomicSpec), `${id}: atomicSpec must be frozen`);
    for (const k of Object.keys(entry.atomicSpec)) {
      assert.ok(ALLOWED_ATOMIC_KEYS.has(k), `${id}: disallowed atomicSpec key "${k}"`);
    }

    const classified = classifyArmoryEntry(entry);
    assert.deepEqual(classified, EXPECTED_ARMORY_CLASS, `Unexpected armory classification for ${id}`);

    const sock = ARMORY_SOCKET_SPECS[id];
    assert.ok(sock, `Missing ARMORY_SOCKET_SPECS for ${id}`);
    assert.equal(sock.faction, faction);
    assert.equal(sock.weaponClass, 'polearm');
    assert.equal(sock.tier, tier);
  }
});

test('all 6 polearms meet vs=0.014m, LOD0/LOD1 grounding, 0 rawPruned, <= 2% bounds drift, drawCalls <= 10, canonical PBR, finite buffers, and unique silhouettes', () => {
  const occupancyHashes = new Set();
  const expectEmissiveMap = new Map(EXPECTED_POLEARMS.map(([id, , , em]) => [id, em]));
  const requiredMatMap = new Map(EXPECTED_POLEARMS.map(([id, , , , mat]) => [id, mat]));

  for (const entry of ENTRIES) {
    const built0 = entry.buildAtomicBuffers({ lodLevel: 0 });
    const built1 = entry.buildAtomicBuffers({ lodLevel: 1 });
    assert.ok(Array.isArray(built0.buffers) && built0.buffers.length > 0, `${entry.id}: empty LOD0 buffers`);
    assert.ok(Array.isArray(built1.buffers) && built1.buffers.length > 0, `${entry.id}: empty LOD1 buffers`);
    assert.ok(built0.stats.drawCalls > 0 && built0.stats.drawCalls <= 10, `${entry.id}: LOD0 drawCalls=${built0.stats.drawCalls} exceeds <= 10`);
    assert.ok(built1.stats.drawCalls > 0 && built1.stats.drawCalls <= 10, `${entry.id}: LOD1 drawCalls=${built1.stats.drawCalls} exceeds <= 10`);
    assert.ok(built0.stats.distinctColorCount >= 18, `${entry.id}: low distinctColorCount=${built0.stats.distinctColorCount}`);
    assert.equal(built0.voxelGrid.voxelSizeMeters, 0.014, `${entry.id}: voxelSizeMeters must be 0.014m`);

    const audit = built0.pruneAudit;
    assert.equal(audit.prePruneComponents, 1, `${entry.id}: LOD0 prePruneComponents=${audit.prePruneComponents}`);
    assert.equal(audit.postPruneComponents, 1, `${entry.id}: LOD0 postPruneComponents=${audit.postPruneComponents}`);
    assert.equal(audit.droppedVoxels, 0, `${entry.id}: LOD0 droppedVoxels=${audit.droppedVoxels}`);
    assert.equal(audit.lod1DroppedVoxels, 0, `${entry.id}: LOD1 rawPruned=${audit.lod1DroppedVoxels}`);
    assert.equal(countConnectedComponents(built0.voxelGrid), 1, `${entry.id}: LOD0 disconnected voxels`);

    const lod1Grid = built0.voxelGrid.downsample(2);
    assert.equal(countConnectedComponents(lod1Grid), 1, `${entry.id}: LOD1 disconnected voxels`);
    assert.equal(lod1Grid.pruneFloatingVoxels({ policy: 'ground' }).pruned, 0, `${entry.id}: LOD1 pruneFloatingVoxels != 0`);

    const occ = computeOccupiedGridBounds(built0.voxelGrid);
    assert.equal(occ.minY, 0, `${entry.id}: grid minY must be 0`);
    assert.ok(occ.solidVoxels > 2000, `${entry.id}: unexpectedly low solid voxels (${occ.solidVoxels})`);

    occupancyHashes.add(computeOccupancyHash(built0.voxelGrid));

    let hasEmissive0 = false;
    let hasEmissive1 = false;
    const reqMat = requiredMatMap.get(entry.id);
    let hasReqMat0 = false;
    for (const buf of built0.buffers) {
      if (buf.materialKey === 'emissive_rune') hasEmissive0 = true;
      if (buf.materialKey === reqMat) hasReqMat0 = true;
      assert.notEqual(buf.materialKey, 'unknown_solid', `${entry.id}: forbidden unknown_solid material`);
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id}: forbidden matte_voxel material`);
      assert.ok(!['water', 'oil', 'magma'].includes(buf.materialKey), `${entry.id}: forbidden static fluid "${buf.materialKey}"`);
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
    assert.equal(hasReqMat0, true, `${entry.id}: expected canonical material "${reqMat}" at LOD0`);

    for (const buf of built1.buffers) {
      if (buf.materialKey === 'emissive_rune') hasEmissive1 = true;
      const resolved = resolveDeclaredMaterial(buf.materialKey);
      assert.ok(resolved && resolved.id !== 29, `${entry.id}: LOD1 fallback materialKey "${buf.materialKey}"`);
      assertFiniteTypedArray(buf.positions, `${entry.id}:lod1:${buf.materialKey}:positions`);
    }
    if (expectEmissiveMap.get(entry.id)) {
      assert.equal(hasEmissive0, true, `${entry.id}: expected emissive_rune at LOD0`);
      assert.equal(hasEmissive1, true, `${entry.id}: expected emissive_rune to survive LOD1`);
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
    for (const [label, pt] of [
      ['grip_m', sock.grip_m],
      ['secondary_m', sock.secondary_m],
      ['tip_m', sock.tip_m],
    ]) {
      assert.ok(
        pt[0] >= h0.bounds.min.x - 0.01 && pt[0] <= h0.bounds.max.x + 0.01 &&
        pt[1] >= h0.bounds.min.y - 0.005 && pt[1] <= h0.bounds.max.y + 0.01 &&
        pt[2] >= h0.bounds.min.z - 0.01 && pt[2] <= h0.bounds.max.z + 0.01,
        `${entry.id}: ${label} out of bounds ${JSON.stringify(pt)} vs ${JSON.stringify(h0.bounds)}`
      );
    }
    assert.ok(Math.abs(Math.hypot(...sock.axis_m) - 1) <= 1e-4);
    assert.ok(Math.abs(Math.hypot(...sock.face_m) - 1) <= 1e-4);

    h0.dispose();
    h0.dispose();
    h1.dispose();
    assert.equal(h0.disposed, true);
  }

  assert.equal(occupancyHashes.size, 6, 'All 6 polearms must have unique 3D occupancy hashes');
});

test('pack source files have zero three imports, zero matte_voxel literals, zero MAT.SCALE typos, zero spaced middots, and zero emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.deepEqual(files.sort(), ['index.js', 'polearmsA.js', 'polearmsB.js']);
  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!/\bfrom\s+['"]three(?:\/|['"])/.test(src), `${file}: forbidden three import`);
    assert.ok(!/\bimport\s*\(\s*['"]three(?:\/|['"])/.test(src), `${file}: forbidden dynamic three import`);
    assert.ok(!/\brequire\s*\(\s*['"]three(?:\/|['"])/.test(src), `${file}: forbidden require('three')`);
    assert.ok(!/['"]matte_voxel['"]/.test(src), `${file}: forbidden matte_voxel literal`);
    assert.ok(!/\bMAT\.SCALE\b/.test(src), `${file}: undefined MAT.SCALE (use MAT.CHITIN)`);
    assert.ok(!SPACED_MIDDOT_RE.test(src), `${file}: forbidden spaced middot`);
    assert.ok(!EMOJI_RE.test(src), `${file}: forbidden Unicode emoji`);
  }
});
