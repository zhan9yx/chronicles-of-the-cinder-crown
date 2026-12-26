/**
 * @file tests/botw-common-monster-variants.test.js
 * W5-1 Verification Suite: Common Monster High-Tier Visual Variants & 10 BotW Camp Clips.
 *
 * Covers all 9 core/hostile/expansion monster family entries:
 * - cfam_goblin_camp_scavenger, cfam_goblin_elite_hierarchy
 * - cfam_kobold_tunnel_scout, cfam_kobold_warren_hierarchy
 * - cfam_orc_camp_raider, cfam_orc_warband_hierarchy
 * - cfam_boarfolk_base, cfam_boarfolk_elite
 * - cfam_skeleton_crypt_warden
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { pack as corePack } from '../src/content/packs/fauna/creature_families_core/index.js';
import { pack as hostilesPack } from '../src/content/packs/fauna/creature_families_hostiles/index.js';
import { pack as expansionPack } from '../src/content/packs/fauna/creature_families_expansion/index.js';
import {
  loadSemanticMaterialTable,
  resolveDeclaredMaterial,
} from '../scripts/export/lib/semantic-materials.mjs';
import { measure } from '../scripts/engineering/lib/v3-measure.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

const ALL_ENTRIES = new Map(
  [...corePack.entries, ...hostilesPack.entries, ...expansionPack.entries].map((e) => [e.id, e]),
);

const MONSTER_IDS = Object.freeze([
  'cfam_goblin_camp_scavenger',
  'cfam_goblin_elite_hierarchy',
  'cfam_kobold_tunnel_scout',
  'cfam_kobold_warren_hierarchy',
  'cfam_orc_camp_raider',
  'cfam_orc_warband_hierarchy',
  'cfam_boarfolk_base',
  'cfam_boarfolk_elite',
  'cfam_skeleton_crypt_warden',
]);

const MODIFIED_FILES = Object.freeze([
  'src/content/packs/fauna/creature_families_core/fam_goblin_base.js',
  'src/content/packs/fauna/creature_families_core/fam_goblin_elite.js',
  'src/content/packs/fauna/creature_families_core/b6_p2_goblin_elite_hierarchy.js',
  'src/content/packs/fauna/creature_families_core/b6_p2_skeleton_crypt_warden.js',
  'src/content/packs/fauna/creature_families_hostiles/fam_kobold_base.js',
  'src/content/packs/fauna/creature_families_hostiles/fam_kobold_elite.js',
  'src/content/packs/fauna/creature_families_hostiles/fam_orc_base.js',
  'src/content/packs/fauna/creature_families_hostiles/fam_orc_elite.js',
  'src/content/packs/fauna/creature_families_expansion/fam_boarfolk_base.js',
  'src/content/packs/fauna/creature_families_expansion/fam_boarfolk_elite.js',
]);

const BOTW_CAMP_CLIPS = Object.freeze([
  'roast_food',
  'warm_fire',
  'doze_nod',
  'blow_alarm_horn',
  'point_taunt',
  'rock_toss',
  'cower_rain',
  'campfire_banter',
  'celebrate_beat',
  'grab_weapon',
]);

const HIGH_TIER_LOOKS = Object.freeze([
  ['cfam_goblin_camp_scavenger', { familyId: 'goblin', rank: 'veteran', specialty: 'horn_lookout', form: 'base', regional: null }],
  ['cfam_goblin_camp_scavenger', { familyId: 'goblin', rank: 'veteran', specialty: 'fire_alchemist', form: 'base', regional: null }],
  ['cfam_goblin_elite_hierarchy', { familyId: 'goblin', rank: 'lord', specialty: 'scrap_warlord', form: 'base', regional: null }],
  ['cfam_goblin_elite_hierarchy', { familyId: 'goblin', rank: 'specialist', specialty: 'bone_shaman', form: 'base', regional: null }],
  ['cfam_goblin_elite_hierarchy', { familyId: 'goblin', rank: 'specialist', specialty: 'fire_alchemist', form: 'base', regional: null }],
  ['cfam_goblin_elite_hierarchy', { familyId: 'goblin', rank: 'specialist', specialty: 'horn_lookout', form: 'base', regional: null }],
  ['cfam_kobold_tunnel_scout', { familyId: 'kobold', rank: 'veteran', specialty: 'torch_sapper', form: 'base', regional: null }],
  ['cfam_kobold_tunnel_scout', { familyId: 'kobold', rank: 'veteran', specialty: 'horn_lookout', form: 'base', regional: null }],
  ['cfam_kobold_warren_hierarchy', { familyId: 'kobold', rank: 'chief', specialty: 'warren_overseer', form: 'base', regional: null }],
  ['cfam_kobold_warren_hierarchy', { familyId: 'kobold', rank: 'specialist', specialty: 'torch_sapper', form: 'base', regional: null }],
  ['cfam_kobold_warren_hierarchy', { familyId: 'kobold', rank: 'specialist', specialty: 'horn_lookout', form: 'base', regional: null }],
  ['cfam_orc_camp_raider', { familyId: 'orc', rank: 'veteran', specialty: 'war_drummer', form: 'base', regional: null }],
  ['cfam_orc_camp_raider', { familyId: 'orc', rank: 'veteran', specialty: 'horn_lookout', form: 'base', regional: null }],
  ['cfam_orc_warband_hierarchy', { familyId: 'orc', rank: 'lord', specialty: 'iron_warchief', form: 'base', regional: null }],
  ['cfam_orc_warband_hierarchy', { familyId: 'orc', rank: 'chief', specialty: 'war_drummer', form: 'base', regional: null }],
  ['cfam_orc_warband_hierarchy', { familyId: 'orc', rank: 'specialist', specialty: 'siege_breacher', form: 'base', regional: null }],
  ['cfam_orc_warband_hierarchy', { familyId: 'orc', rank: 'specialist', specialty: 'shaman', form: 'base', regional: null }],
  ['cfam_boarfolk_base', { familyId: 'boarfolk', rank: 'veteran', specialty: 'butcher', form: 'base', regional: null }],
  ['cfam_boarfolk_base', { familyId: 'boarfolk', rank: 'veteran', specialty: 'horn_blower', form: 'base', regional: null }],
  ['cfam_boarfolk_elite', { familyId: 'boarfolk', rank: 'chief', specialty: 'banner_chief', form: 'base', regional: null }],
  ['cfam_boarfolk_elite', { familyId: 'boarfolk', rank: 'lord', specialty: null, form: 'base', regional: null }],
  ['cfam_boarfolk_elite', { familyId: 'boarfolk', rank: 'specialist', specialty: 'butcher', form: 'base', regional: null }],
  ['cfam_boarfolk_elite', { familyId: 'boarfolk', rank: 'specialist', specialty: 'ramcharger', form: 'base', regional: null }],
  ['cfam_boarfolk_elite', { familyId: 'boarfolk', rank: 'specialist', specialty: 'bristle_warden', form: 'base', regional: null }],
  ['cfam_skeleton_crypt_warden', { familyId: 'skeleton', rank: 'veteran', specialty: 'captain', form: 'base', regional: null }],
  ['cfam_skeleton_crypt_warden', { familyId: 'skeleton', rank: 'specialist', specialty: 'marksman', form: 'base', regional: null }],
  ['cfam_skeleton_crypt_warden', { familyId: 'skeleton', rank: 'specialist', specialty: 'heavy', form: 'base', regional: null }],
  ['cfam_skeleton_crypt_warden', { familyId: 'skeleton', rank: 'specialist', specialty: 'horn_blower', form: 'base', regional: null }],
]);

const BASE_HEIGHTS_M = Object.freeze({
  cfam_goblin_camp_scavenger: 1.12,
  cfam_goblin_elite_hierarchy: 1.155,
  cfam_kobold_tunnel_scout: 1.144,
  cfam_kobold_warren_hierarchy: 1.232,
  cfam_orc_camp_raider: 1.995,
  cfam_orc_warband_hierarchy: 2.18,
  cfam_boarfolk_base: 1.634,
  cfam_boarfolk_elite: 1.92,
  cfam_skeleton_crypt_warden: 1.808,
});

function inspectOccupiedMaterialKeys(entry, opts = {}) {
  const table = loadSemanticMaterialTable();
  const bad = [];
  const handle = entry.buildVisual({
    lodLevel: opts.lodLevel ?? 0,
    look: opts.look,
    rank: opts.look?.rank,
    specialty: opts.look?.specialty,
    inspectGrid(g, boneName) {
      const cells = g.packedCells ?? g.cells;
      const seenIds = new Set();
      for (let i = 0; i < cells.length; i += 1) {
        const v = cells[i];
        if (v !== 0) seenIds.add((v >>> 24) & 0xff);
      }
      for (const id of seenIds) {
        const key = g.materialKeys?.[id - 1];
        if (!key || key === 'matte_voxel' || key === 'matte' || key === 'metallic_forged' || key === 'emissive_eye') {
          bad.push({ bone: boneName, id, key });
          continue;
        }
        const resolved = resolveDeclaredMaterial(key, table);
        if (!resolved || resolved.id === table.unknownSolid.id) {
          bad.push({ bone: boneName, id, key });
        }
      }
    },
  });
  handle.dispose?.();
  return bad;
}

test('1. Hygiene: zero three imports, zero spaced middots, zero Unicode emoji across all 10 files', () => {
  const spacedMiddot = /\s\u00b7|\u00b7\s/;
  const emojiRe = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
  const threeRe = /^\s*(?:import|export)\s[\s\S]*?from\s+['"]three['"]/m;
  for (const rel of MODIFIED_FILES) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(threeRe.test(src), false, `${rel} must never import three`);
    assert.equal(spacedMiddot.test(src), false, `${rel} must not contain spaced middot`);
    assert.equal(emojiRe.test(src), false, `${rel} must not contain Unicode emoji`);
  }
});

test('2. All 9 base entries pass v3-measure with 0 defects, <= 8% height drift, grounded at y=0, and draws <= 24', () => {
  for (const id of MONSTER_IDS) {
    const entry = ALL_ENTRIES.get(id);
    assert.ok(entry, `Missing entry ${id}`);
    const m = measure(entry, entry.packId || 'pack', false);
    assert.deepEqual(m.defects, [], `${id} measure defects: ${JSON.stringify(m.defects)}`);
    assert.ok(Math.abs(m.minY) <= 0.001, `${id} minY=${m.minY}`);
    assert.ok(m.lod0.draws <= 24, `${id} LOD0 draws=${m.lod0.draws} > 24`);
    assert.ok(m.lod1.draws <= 24, `${id} LOD1 draws=${m.lod1.draws} > 24`);
    const baseH = BASE_HEIGHTS_M[id];
    const drift = Math.abs(m.size[1] - baseH) / baseH;
    assert.ok(drift <= 0.08, `${id} height drift ${(drift * 100).toFixed(2)}% > 8% (${m.size[1]} vs ${baseH})`);
  }
});

test('3. Zero matte_voxel or legacy material keys across all 9 base entries and all 28 high-tier BotW role variants', () => {
  for (const id of MONSTER_IDS) {
    const entry = ALL_ENTRIES.get(id);
    assert.deepEqual(inspectOccupiedMaterialKeys(entry, { lodLevel: 0 }), [], `${id} base bad material keys`);
  }
  const baseVoxels = new Map();
  for (const id of MONSTER_IDS) {
    const h = ALL_ENTRIES.get(id).buildVisual({ lodLevel: 0 });
    baseVoxels.set(id, h.stats.solidVoxels);
    h.dispose?.();
  }
  for (const [id, look] of HIGH_TIER_LOOKS) {
    const entry = ALL_ENTRIES.get(id);
    const bad = inspectOccupiedMaterialKeys(entry, { lodLevel: 0, look });
    assert.deepEqual(bad, [], `${id} ${JSON.stringify(look)} bad material keys: ${JSON.stringify(bad)}`);
    const h = entry.buildVisual({ lodLevel: 0, look, rank: look.rank, specialty: look.specialty });
    assert.ok(h.stats.drawCalls <= 24, `${id} ${look.specialty || look.rank} draws=${h.stats.drawCalls} > 24`);
    assert.ok(Math.abs(h.bounds.min.y) <= 0.001, `${id} ${look.specialty || look.rank} minY=${h.bounds.min.y}`);
    const refVoxels = (id === 'cfam_kobold_warren_hierarchy' && look.specialty === 'warren_overseer')
      || (id === 'cfam_boarfolk_elite' && look.specialty === 'banner_chief')
      ? (() => {
          const cmp = entry.buildVisual({ lodLevel: 0, look: { ...look, rank: 'specialist', specialty: id === 'cfam_kobold_warren_hierarchy' ? 'archer' : 'butcher' } });
          const v = cmp.stats.solidVoxels;
          cmp.dispose?.();
          return v;
        })()
      : baseVoxels.get(id);
    assert.notEqual(
      h.stats.solidVoxels,
      refVoxels,
      `${id} ${look.specialty || look.rank} must have distinct sculpted geometry`,
    );
    h.dispose?.();
  }
});

test('4. All 9 monsters drive all 10 BotW camp primitives via animate() and bindMotion() within joint limits', () => {
  for (const id of MONSTER_IDS) {
    const entry = ALL_ENTRIES.get(id);
    const h = entry.buildVisual({ lodLevel: 0 });
    assert.ok(h.joints?.root, `${id} missing root joint`);
    const rootPos0 = [h.joints.root.position.x, h.joints.root.position.y, h.joints.root.position.z];
    const driver = h.bindMotion(h.object3D, {}, `test_${id}`);
    const snap = (joints) => Object.values(joints).flatMap((j) => [j.rotation.x, j.rotation.y, j.rotation.z]);
    const diff = (a, b) => a.some((v, i) => Math.abs(v - b[i]) > 1e-3);

    for (const clip of BOTW_CAMP_CLIPS) {
      assert.equal(h.animate(0.2, clip), true, `${id}.animate(${clip}) must return true`);
      const p0 = snap(h.joints);
      assert.equal(h.animate(0.75, clip), true, `${id}.animate(${clip}) t=0.75 must return true`);
      const p1 = snap(h.joints);
      assert.ok(diff(p0, p1), `${id} ${clip} pose must animate across time`);

      assert.deepEqual(
        [h.joints.root.position.x, h.joints.root.position.y, h.joints.root.position.z],
        rootPos0,
        `${id} ${clip} must keep root locked`,
      );
      for (const j of Object.values(h.joints)) {
        assert.ok(Number.isFinite(j.rotation.x) && Number.isFinite(j.rotation.y) && Number.isFinite(j.rotation.z));
        if (j.limits) {
          assert.ok(j.rotation.x >= j.limits.rx[0] - 1e-6 && j.rotation.x <= j.limits.rx[1] + 1e-6, `${id} ${clip} ${j.name}.rx=${j.rotation.x} outside ${j.limits.rx}`);
          assert.ok(j.rotation.y >= j.limits.ry[0] - 1e-6 && j.rotation.y <= j.limits.ry[1] + 1e-6, `${id} ${clip} ${j.name}.ry=${j.rotation.y} outside ${j.limits.ry}`);
          assert.ok(j.rotation.z >= j.limits.rz[0] - 1e-6 && j.rotation.z <= j.limits.rz[1] + 1e-6, `${id} ${clip} ${j.name}.rz=${j.rotation.z} outside ${j.limits.rz}`);
          if (j.limits.bend != null) {
            assert.ok(Math.hypot(j.rotation.x, j.rotation.y) <= j.limits.bend + 1e-6, `${id} ${clip} ${j.name} bend exceeded`);
          }
        }
      }
      assert.equal(driver.update(0.45, clip), true, `${id} bindMotion driver.update(${clip}) must return true`);
    }
    h.dispose?.();
  }
});
