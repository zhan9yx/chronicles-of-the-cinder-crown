/**
 * @file tests/botw-common-monster-variants.test.js
 * Canonical Verification Suite: Camp Monster Variants & 10 Native BotW Camp Clips.
 *
 * Covers all 9 core/hostile/expansion camp monster family entries:
 * - cfam_goblin_camp_scavenger, cfam_goblin_elite_hierarchy
 * - cfam_kobold_tunnel_scout, cfam_kobold_warren_hierarchy
 * - cfam_orc_camp_raider, cfam_orc_warband_hierarchy
 * - cfam_boarfolk_base, cfam_boarfolk_elite
 * - cfam_skeleton_crypt_warden
 *
 * Every tested variant MUST be a real reachable canonical look tuple produced by
 * `FamilyProfile.familyLook` and mounted end-to-end through `FamilyVisuals.mount()`,
 * with zero inline BotW clip monkey-patches and zero `botwRoleVariants` side-channels.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { pack as corePack } from '../src/content/packs/fauna/creature_families_core/index.js';
import { pack as hostilesPack } from '../src/content/packs/fauna/creature_families_hostiles/index.js';
import { pack as expansionPack } from '../src/content/packs/fauna/creature_families_expansion/index.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { familyLook } from '../src/ai/ecology/FamilyProfile.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import { declaredLooks } from '../src/core/creature_motion/FamilyCoverage.js';
import { FamilyVisuals } from '../src/core/creature_motion/FamilyVisuals.js';
import { SpecialMaterialChannels } from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import {
  loadSemanticMaterialTable,
  resolveDeclaredMaterial,
} from '../scripts/export/lib/semantic-materials.mjs';
import { measure } from '../scripts/engineering/lib/v3-measure.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

const ALL_ENTRIES_LIST = [...corePack.entries, ...hostilesPack.entries, ...expansionPack.entries];
const ALL_ENTRIES = new Map(ALL_ENTRIES_LIST.map((e) => [e.id, e]));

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
  'src/content/packs/fauna/creature_families_core/fam_skeleton_base.js',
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

const CANONICAL_CAMP_LOOKS = Object.freeze([
  ['cfam_goblin_camp_scavenger', { familyId: 'goblin', rank: 'veteran', specialty: null, form: 'base', regional: null }],
  ['cfam_goblin_camp_scavenger', { familyId: 'goblin', rank: 'veteran', specialty: null, form: 'short_ear', regional: null }],
  ['cfam_goblin_camp_scavenger', { familyId: 'goblin', rank: 'veteran', specialty: null, form: 'base', regional: 'dust_coat' }],
  ['cfam_goblin_elite_hierarchy', { familyId: 'goblin', rank: 'lord', specialty: null, form: 'base', regional: null }],
  ['cfam_goblin_elite_hierarchy', { familyId: 'goblin', rank: 'specialist', specialty: 'shaman', form: 'base', regional: null }],
  ['cfam_goblin_elite_hierarchy', { familyId: 'goblin', rank: 'specialist', specialty: 'mage', form: 'base', regional: null }],
  ['cfam_goblin_elite_hierarchy', { familyId: 'goblin', rank: 'specialist', specialty: 'archer', form: 'base', regional: null }],
  ['cfam_goblin_elite_hierarchy', { familyId: 'goblin', rank: 'specialist', specialty: 'heavy', form: 'base', regional: null }],
  ['cfam_kobold_tunnel_scout', { familyId: 'kobold', rank: 'veteran', specialty: null, form: 'base', regional: null }],
  ['cfam_kobold_tunnel_scout', { familyId: 'kobold', rank: 'veteran', specialty: null, form: 'split_ear', regional: null }],
  ['cfam_kobold_warren_hierarchy', { familyId: 'kobold', rank: 'chief', specialty: null, form: 'base', regional: null }],
  ['cfam_kobold_warren_hierarchy', { familyId: 'kobold', rank: 'specialist', specialty: 'heavy', form: 'base', regional: null }],
  ['cfam_kobold_warren_hierarchy', { familyId: 'kobold', rank: 'specialist', specialty: 'archer', form: 'base', regional: null }],
  ['cfam_orc_camp_raider', { familyId: 'orc', rank: 'veteran', specialty: null, form: 'base', regional: null }],
  ['cfam_orc_camp_raider', { familyId: 'orc', rank: 'veteran', specialty: null, form: 'broad_tusks', regional: null }],
  ['cfam_orc_warband_hierarchy', { familyId: 'orc', rank: 'lord', specialty: null, form: 'base', regional: null }],
  ['cfam_orc_warband_hierarchy', { familyId: 'orc', rank: 'chief', specialty: null, form: 'broad_tusks', regional: null }],
  ['cfam_orc_warband_hierarchy', { familyId: 'orc', rank: 'specialist', specialty: 'heavy', form: 'base', regional: null }],
  ['cfam_orc_warband_hierarchy', { familyId: 'orc', rank: 'specialist', specialty: 'archer', form: 'base', regional: null }],
  ['cfam_orc_warband_hierarchy', { familyId: 'orc', rank: 'specialist', specialty: 'shaman', form: 'base', regional: null }],
  ['cfam_boarfolk_base', { familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'base', regional: null }],
  ['cfam_boarfolk_base', { familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'long_tusks', regional: null }],
  ['cfam_boarfolk_base', { familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'long_tusks', regional: 'mud_bristle' }],
  ['cfam_boarfolk_elite', { familyId: 'boarfolk', rank: 'chief', specialty: null, form: 'base', regional: null }],
  ['cfam_boarfolk_elite', { familyId: 'boarfolk', rank: 'lord', specialty: null, form: 'base', regional: null }],
  ['cfam_boarfolk_elite', { familyId: 'boarfolk', rank: 'specialist', specialty: 'tuskguard', form: 'base', regional: null }],
  ['cfam_boarfolk_elite', { familyId: 'boarfolk', rank: 'specialist', specialty: 'ramcharger', form: 'broad_tusks', regional: null }],
  ['cfam_boarfolk_elite', { familyId: 'boarfolk', rank: 'specialist', specialty: 'bristle_warden', form: 'base', regional: 'mud_bristle' }],
  ['cfam_skeleton_crypt_warden', { familyId: 'skeleton', rank: 'veteran', specialty: null, form: 'base', regional: null }],
  ['cfam_skeleton_crypt_warden', { familyId: 'skeleton', rank: 'specialist', specialty: 'archer', form: 'base', regional: null }],
  ['cfam_skeleton_crypt_warden', { familyId: 'skeleton', rank: 'specialist', specialty: 'heavy', form: 'base', regional: null }],
  ['cfam_skeleton_crypt_warden', { familyId: 'skeleton', rank: 'warden', specialty: null, form: 'base', regional: null }],
  ['cfam_skeleton_crypt_warden', { familyId: 'skeleton', rank: 'warden', specialty: null, form: 'broken_rib', regional: 'mineral_crust' }],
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

function synthesizeAppearanceForLook(spec, targetLook) {
  const table = spec.family.lookTable ?? null;
  if (table) {
    const tier = table.tiers.findIndex((slot) => slot && slot.rank === targetLook.rank);
    assert.ok(tier >= 0, `Rank ${targetLook.rank} not in ${targetLook.familyId} lookTable tiers`);
    const biomeId = spec.biomes[0];
    assert.ok(biomeId, `Missing biome for ${targetLook.familyId}`);
    const selection = {
      form: targetLook.form,
      regional: targetLook.regional,
      ...(targetLook.specialty !== null ? { specialty: targetLook.specialty } : {}),
    };
    const app = appearance(`camp_${targetLook.familyId}_${tier}`, spec.speciesId, biomeId, tier, '00000000', []);
    const resolved = familyLook(spec, app, selection);
    assert.deepEqual(resolved, targetLook, `familyLook mismatch for ${JSON.stringify(targetLook)}`);
    return { app, selection };
  }

  const ranks = spec.family.ranks;
  const tier = ranks.indexOf(targetLook.rank);
  assert.ok(tier >= 0, `Rank ${targetLook.rank} not in ${targetLook.familyId} ranks ${JSON.stringify(ranks)}`);
  const forms = spec.family.forms;
  const formIdx = forms.indexOf(targetLook.form);
  assert.ok(formIdx >= 0, `Form ${targetLook.form} not in ${targetLook.familyId} forms ${JSON.stringify(forms)}`);
  const morphHash = formIdx.toString(16).padStart(8, '0');
  const biomeId = spec.biomes.find((b) => {
    const r = Object.hasOwn(spec.family.regional, b) ? spec.family.regional[b] : null;
    return r === targetLook.regional;
  });
  assert.ok(biomeId, `Missing biome for ${targetLook.familyId} regional=${String(targetLook.regional)}`);
  for (let i = 0; i < 128; i += 1) {
    const app = appearance(`camp_${targetLook.familyId}_${tier}_${i}`, spec.speciesId, biomeId, tier, morphHash, []);
    const resolved = familyLook(spec, app);
    if (
      resolved.familyId === targetLook.familyId &&
      resolved.rank === targetLook.rank &&
      resolved.specialty === targetLook.specialty &&
      resolved.form === targetLook.form &&
      resolved.regional === targetLook.regional
    ) {
      return { app, selection: undefined };
    }
  }
  throw new Error(`Unreachable look tuple in FamilyProfile.familyLook: ${JSON.stringify(targetLook)}`);
}

function inspectOccupiedMaterialKeys(entry, opts = {}) {
  const table = loadSemanticMaterialTable();
  const bad = [];
  const handle = entry.buildVisual({
    lodLevel: opts.lodLevel ?? 0,
    look: opts.look,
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

test('1. Hygiene & architecture: zero three imports, zero spaced middots, zero Unicode emoji, zero ad-hoc BotW patches/side-channels', () => {
  const spacedMiddot = /\s\u00b7|\u00b7\s/;
  const emojiRe = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
  const threeRe = /^\s*(?:import|export)\s[\s\S]*?from\s+['"]three['"]/m;
  const forbiddenRe = /\b(?:botwRoleVariants|HIGH_TIER_VARIANTS|highTierVariants|BOTW_CAMP_CLIPS|BOTW_SET|_apply\w*BotwClip|apply\w+Botw)\b|ctx\.variant\b|ctx\.specialty\b/;
  for (const rel of MODIFIED_FILES) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(threeRe.test(src), false, `${rel} must never import three`);
    assert.equal(spacedMiddot.test(src), false, `${rel} must not contain spaced middot`);
    assert.equal(emojiRe.test(src), false, `${rel} must not contain Unicode emoji`);
    const bad = src.match(forbiddenRe);
    assert.equal(bad, null, `${rel} must not contain ad-hoc side-channel or inline BotW patch: ${bad?.[0]}`);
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

test('3. Every camp variant is a canonical FamilyProfile.familyLook tuple, mounts cleanly via FamilyVisuals, emits 0 matte_voxel, and sculpts distinct 3D geometry', () => {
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

  const channels = new SpecialMaterialChannels();
  const visuals = new FamilyVisuals({
    channels,
    resolveEntry: (look) => {
      const spec = families.byCard[look.familyId];
      const candidates = ALL_ENTRIES_LIST.filter((e) => e.creatureFamily?.id === look.familyId);
      return candidates.find((e) => declaredLooks(spec, e)(look)) ?? null;
    },
  });

  try {
    for (const [id, look] of CANONICAL_CAMP_LOOKS) {
      const entry = ALL_ENTRIES.get(id);
      const spec = families.byCard[look.familyId];
      assert.ok(spec, `Missing FamilyCatalog spec for ${look.familyId}`);
      assert.equal(declaredLooks(spec, entry)(look), true, `${id} must declare canonical look ${JSON.stringify(look)}`);

      const { app, selection } = synthesizeAppearanceForLook(spec, look);
      const mounted = visuals.mount(spec, app, 0, selection);
      assert.ok(mounted, `FamilyVisuals.mount failed for ${id} ${JSON.stringify(look)}`);
      mounted.dispose();

      const bad = inspectOccupiedMaterialKeys(entry, { lodLevel: 0, look });
      assert.deepEqual(bad, [], `${id} ${JSON.stringify(look)} bad material keys: ${JSON.stringify(bad)}`);
      const h = entry.buildVisual({ lodLevel: 0, look });
      assert.ok(h.stats.drawCalls <= 24, `${id} ${JSON.stringify(look)} draws=${h.stats.drawCalls} > 24`);
      assert.ok(Math.abs(h.bounds.min.y) <= 0.001, `${id} ${JSON.stringify(look)} minY=${h.bounds.min.y}`);

      const isDefaultLook =
        (id === 'cfam_kobold_warren_hierarchy' && look.rank === 'chief' && look.form === 'base') ||
        (id === 'cfam_boarfolk_elite' && look.rank === 'chief' && look.form === 'base');
      const refVoxels = isDefaultLook
        ? (() => {
            const altLook = id === 'cfam_kobold_warren_hierarchy'
              ? { familyId: 'kobold', rank: 'specialist', specialty: 'archer', form: 'base', regional: null }
              : { familyId: 'boarfolk', rank: 'specialist', specialty: 'tuskguard', form: 'base', regional: null };
            const cmp = entry.buildVisual({ lodLevel: 0, look: altLook });
            const v = cmp.stats.solidVoxels;
            cmp.dispose?.();
            return v;
          })()
        : baseVoxels.get(id);
      assert.notEqual(
        h.stats.solidVoxels,
        refVoxels,
        `${id} ${JSON.stringify(look)} must have distinct sculpted geometry`,
      );
      h.dispose?.();
    }
  } finally {
    channels.dispose();
  }
});

test('4. All 9 monsters drive all 10 BotW camp clips natively via CreatureMotionDriver within joint limits', () => {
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
