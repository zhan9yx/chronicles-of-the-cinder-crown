/**
 * @file tests/enchanted-relics-and-lanterns-pack.test.js
 * Comprehensive verification suite for standalone pack_enchanted_relics_and_lanterns
 * (6 cultural off-hand exploration lanterns, censers, and arcane focus orbs).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ARMORY_SOCKET_SPECS,
  ENCHANTED_RELIC_IDS,
  ENCHANTED_RELIC_SPECS,
  ENTRIES,
  NINE_CANONICAL_POLITY_IDS,
  OFFHAND_RELIC_LINKS,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  createPack,
  entries,
  getEntries,
  pack,
} from '../src/content/packs/weapons_tools/enchanted_relics_and_lanterns/index.js';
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
  '../src/content/packs/weapons_tools/enchanted_relics_and_lanterns'
);

const EXPECTED_RELICS = Object.freeze([
  ['off_morningstar_dawn_storm_lantern', 'kingdom_morningstar', 'lantern', 'T2'],
  ['off_sunken_bell_plague_censer', 'sunken_bell_order', 'focus', 'T3'],
  ['off_silver_spire_astral_armillary_orb', 'silver_spire_academy', 'focus', 'T3'],
  ['off_emeraldbough_spirit_bloom_totem', 'concord_emerald_bough', 'focus', 'T3'],
  ['off_copperanvil_deepdelve_miners_lamp', 'commonwealth_copperanvil', 'lantern', 'T2'],
  ['off_drow_abyssal_soul_chalice', 'underdark_drow_enclave', 'focus', 'T3'],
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

test('pack metadata, exports, OFFHAND_RELIC_LINKS, and AssetPackContract validation pass', () => {
  assert.equal(PACK_ID, 'pack_enchanted_relics_and_lanterns');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'weapons_tools');
  assert.deepEqual(PACK_BASE_CLASSES_USED, ['IsekaiRelicAndGuildArtifactBase']);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(ENTRIES.length, 6);
  assert.equal(entries.length, 6);
  assert.equal(getEntries().length, 6);
  assert.equal(ENCHANTED_RELIC_IDS.length, 6);
  assert.equal(ENCHANTED_RELIC_SPECS.length, 6);
  assert.equal(Object.keys(OFFHAND_RELIC_LINKS).length, 6);
  assert.equal(Object.keys(ARMORY_SOCKET_SPECS).length, 6);

  const builtPack = createPack();
  assert.equal(builtPack.packId, PACK_ID);
  assert.equal(builtPack.entries.length, 6);
  assert.equal(builtPack.offhandRelicLinks, OFFHAND_RELIC_LINKS);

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
    assert.equal(inst.weaponMeta.handedness, 'off_hand');
    assert.equal(inst.weaponMeta.armoryReady, true);
    assert.equal(inst.weaponMeta.faction, inst.faction);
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

test('all 6 entries match weaponMeta, faction links, atomicSpec whitelist, and classifyArmoryEntry', () => {
  const byId = new Map(ENTRIES.map((e) => [e.id, e]));
  assert.equal(byId.size, EXPECTED_RELICS.length);

  for (const [id, faction, weaponClass, tier] of EXPECTED_RELICS) {
    const entry = byId.get(id);
    assert.ok(entry, `Missing entry ${id}`);
    assert.equal(entry.faction, faction);
    assert.equal(entry.tier, tier);
    assert.ok(
      NINE_CANONICAL_POLITY_IDS.includes(entry.polityId),
      `${id}: non-canonical polityId ${entry.polityId}`
    );

    const link = OFFHAND_RELIC_LINKS[id];
    assert.ok(link, `Missing OFFHAND_RELIC_LINKS for ${id}`);
    assert.equal(link.faction, faction);
    assert.equal(link.weaponClass, weaponClass);
    assert.equal(link.handedness, 'off_hand');
    assert.equal(link.tier, tier);

    const wm = entry.weaponMeta;
    assert.ok(wm && Object.isFrozen(wm), `${id}: weaponMeta must be frozen`);
    assert.equal(wm.weaponClass, weaponClass);
    assert.equal(wm.handedness, 'off_hand');
    assert.equal(wm.tier, tier);
    assert.equal(wm.faction, faction);
    assert.equal(wm.armoryReady, true);
    assert.ok(
      wm.gripDiameterMeters >= 0.025 && wm.gripDiameterMeters <= 0.05,
      `${id}: gripDiameter out of range`
    );
    assert.equal(wm.handGripSocket.socketId, 'grip.L');
    assert.equal(wm.handGripSocket.parentBoneId, 'hand.L');
    const q = wm.handGripSocket.rotation;
    assert.ok(
      Math.abs(Math.hypot(q.x, q.y, q.z, q.w) - 1) <= 0.001,
      `${id}: non-unit handGripSocket quaternion`
    );
    assert.ok(
      wm.castOrigin && Number.isFinite(wm.castOrigin.x) && Number.isFinite(wm.castOrigin.y) && Number.isFinite(wm.castOrigin.z),
      `${id}: requires calibrated finite castOrigin`
    );
    assert.ok(
      wm.tipSocket && wm.tipSocket.socketId === 'tip' && wm.tipSocket.parentBoneId === 'hand.L',
      `${id}: requires calibrated tipSocket`
    );

    assert.ok(Object.isFrozen(entry.atomicSpec), `${id}: atomicSpec must be frozen`);
    for (const k of Object.keys(entry.atomicSpec)) {
      assert.ok(ALLOWED_ATOMIC_KEYS.has(k), `${id}: disallowed atomicSpec key "${k}"`);
    }

    const classified = classifyArmoryEntry(entry);
    assert.deepEqual(
      classified,
      { kind: 'shield', combat_set: 'sword_shield', hand: 'offhand', primary_side: 'left' },
      `Unexpected armory classification for ${id}`
    );

    const sock = ARMORY_SOCKET_SPECS[id];
    assert.ok(sock, `Missing ARMORY_SOCKET_SPECS for ${id}`);
    assert.equal(sock.faction, faction);
    assert.equal(sock.weaponClass, weaponClass);
    assert.equal(sock.tier, tier);
  }
});

test('all 6 relics meet LOD0 & LOD1 grounding, 0 rawPruned, <= 2% bounds drift, drawCalls <= 10, canonical PBR, emissive core survival, finite buffers, and unique silhouettes', () => {
  const occupancyHashes = new Set();

  for (const entry of ENTRIES) {
    const built0 = entry.buildAtomicBuffers({ lodLevel: 0 });
    const built1 = entry.buildAtomicBuffers({ lodLevel: 1 });
    assert.ok(Array.isArray(built0.buffers) && built0.buffers.length > 0, `${entry.id}: empty LOD0 buffers`);
    assert.ok(Array.isArray(built1.buffers) && built1.buffers.length > 0, `${entry.id}: empty LOD1 buffers`);
    assert.ok(
      built0.stats.drawCalls > 0 && built0.stats.drawCalls <= 10,
      `${entry.id}: drawCalls=${built0.stats.drawCalls} exceeds <= 10`
    );
    assert.ok(
      built1.stats.drawCalls > 0 && built1.stats.drawCalls <= 10,
      `${entry.id}: LOD1 drawCalls=${built1.stats.drawCalls} exceeds <= 10`
    );
    assert.ok(
      built0.stats.distinctColorCount >= 18,
      `${entry.id}: low distinctColorCount=${built0.stats.distinctColorCount}`
    );
    assert.ok(
      built0.voxelGrid.voxelSizeMeters >= 0.010 && built0.voxelGrid.voxelSizeMeters <= 0.012,
      `${entry.id}: voxelSizeMeters=${built0.voxelGrid.voxelSizeMeters} outside [0.010, 0.012]`
    );

    // Pre/post prune zero-dropped-voxel invariant at BOTH LOD0 and LOD1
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
    assert.ok(occ.solidVoxels > 1000, `${entry.id}: unexpectedly low solid voxels (${occ.solidVoxels})`);
    occupancyHashes.add(computeOccupancyHash(built0.voxelGrid));

    // Check materials strictly canonical with zero matte_voxel or static fluids, and blazing emissive survival
    let hasEmissive0 = false;
    let hasEmissive1 = false;
    for (const buf of built0.buffers) {
      if (buf.materialKey === 'emissive_rune') hasEmissive0 = true;
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id}: forbidden matte_voxel material`);
      assert.notEqual(buf.materialKey, 'unknown_solid', `${entry.id}: forbidden unknown_solid material`);
      assert.ok(
        !['water', 'oil', 'magma'].includes(buf.materialKey),
        `${entry.id}: forbidden static fluid "${buf.materialKey}"`
      );
      const resolved = resolveDeclaredMaterial(buf.materialKey);
      assert.ok(
        resolved && resolved.key !== 'matte_voxel' && resolved.key !== 'unknown_solid',
        `${entry.id}: undeclared materialKey "${buf.materialKey}"`
      );
      assert.ok(buf.positions.length > 0 && buf.positions.length % 3 === 0);
      assert.equal(buf.normals.length, buf.positions.length);
      assert.equal(buf.colors.length, buf.positions.length);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);
      for (let i = 0; i < buf.positions.length; i += 1) {
        assert.ok(Number.isFinite(buf.positions[i]), `${entry.id}: non-finite position`);
        assert.ok(Number.isFinite(buf.normals[i]), `${entry.id}: non-finite normal`);
        assert.ok(Number.isFinite(buf.colors[i]), `${entry.id}: non-finite color`);
      }
    }
    for (const buf of built1.buffers) {
      if (buf.materialKey === 'emissive_rune') hasEmissive1 = true;
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id}: LOD1 forbidden matte_voxel material`);
      for (let i = 0; i < buf.positions.length; i += 1) {
        assert.ok(Number.isFinite(buf.positions[i]), `${entry.id}: LOD1 non-finite position`);
        assert.ok(Number.isFinite(buf.normals[i]), `${entry.id}: LOD1 non-finite normal`);
        assert.ok(Number.isFinite(buf.colors[i]), `${entry.id}: LOD1 non-finite color`);
      }
    }
    assert.equal(hasEmissive0, true, `${entry.id}: expected emissive_rune core at LOD0`);
    assert.equal(hasEmissive1, true, `${entry.id}: expected emissive_rune core to survive LOD1`);

    // Grounded minY === 0 and <= 2% bounds drift between LOD0 and LOD1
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

    // Verify calibrated grip and castOrigin/tip sockets lie strictly inside model bounds
    const sock = ARMORY_SOCKET_SPECS[entry.id];
    assert.equal(sock.bounds_min_m[1], 0);
    assert.ok(
      sock.grip_m[0] >= h0.bounds.min.x - 0.005 && sock.grip_m[0] <= h0.bounds.max.x + 0.005 &&
      sock.grip_m[1] >= h0.bounds.min.y + 0.02 && sock.grip_m[1] <= h0.bounds.max.y - 0.005 &&
      sock.grip_m[2] >= h0.bounds.min.z - 0.005 && sock.grip_m[2] <= h0.bounds.max.z + 0.005,
      `${entry.id}: grip_m out of bounds ${JSON.stringify(sock.grip_m)}`
    );
    assert.ok(
      sock.tip_m[0] >= h0.bounds.min.x - 0.005 && sock.tip_m[0] <= h0.bounds.max.x + 0.005 &&
      sock.tip_m[1] >= h0.bounds.min.y + 0.05 && sock.tip_m[1] <= h0.bounds.max.y - 0.005 &&
      sock.tip_m[2] >= h0.bounds.min.z - 0.005 && sock.tip_m[2] <= h0.bounds.max.z + 0.005,
      `${entry.id}: tip_m out of bounds ${JSON.stringify(sock.tip_m)}`
    );
    assert.ok(Math.abs(Math.hypot(...sock.axis_m) - 1) <= 1e-4);
    assert.ok(Math.abs(Math.hypot(...sock.face_m) - 1) <= 1e-4);

    h0.dispose();
    h0.dispose();
    h1.dispose();
    assert.equal(h0.disposed, true);
  }

  assert.equal(occupancyHashes.size, 6, 'All 6 off-hand relic silhouettes must have unique 3D occupancy hashes');
});

test('pack source files have zero three imports, zero matte_voxel literals, zero spaced middots, and zero emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.deepEqual(files.sort(), ['index.js', 'relicsA.js', 'relicsB.js']);
  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!/\bfrom\s+['"]three(?:\/|['"])/.test(src), `${file}: forbidden three import`);
    assert.ok(!/\bimport\s*\(\s*['"]three(?:\/|['"])/.test(src), `${file}: forbidden dynamic three import`);
    assert.ok(!/\brequire\s*\(\s*['"]three(?:\/|['"])/.test(src), `${file}: forbidden require('three')`);
    assert.ok(!/['"]matte_voxel['"]/.test(src), `${file}: forbidden matte_voxel literal`);
    assert.ok(!SPACED_MIDDOT_RE.test(src), `${file}: forbidden spaced middot`);
    assert.ok(!EMOJI_RE.test(src), `${file}: forbidden Unicode emoji`);
  }
});
